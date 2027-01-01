import CoreAudioKit
import UIKit
import WebKit

/// Full-screen WKWebView hosting the game as it is online, plus the glue
/// between the native MIDIBridge and the injected Web MIDI shim. The game's
/// settings ask through that bridge for the system Bluetooth MIDI pairing
/// sheet, which is the only way to pair a BLE device here — iOS pairs them per
/// app, not in Settings.
final class ViewController: UIViewController {
  /// The page's own background (`--paper` in styles.css), so that nothing
  /// flashes white before it has drawn; the launch screen wears it too
  /// (project.yml).
  private static let paper = UIColor(named: "Paper")

  private var webView: WKWebView!
  private let midiBridge = MIDIBridge()
  /// Covers the webview when a load fails. Everything this app shows comes from
  /// the network, so without it a failed load is a blank screen with no way
  /// out — the state an offline launch lands in.
  private lazy var loadFailureView: UIView = makeLoadFailureView()
  /// Samples the page's wake lock (see refreshScreenAwake).
  private var wakeLockPoll: Timer?
  /// The Bluetooth pairing sheet while it is up, and the input endpoints there
  /// were when it went up — see dismissPairingIfKitArrived.
  private weak var pairingSheet: UIViewController?
  private var inputsBeforePairing: Set<Int32> = []

  /// Written once, in project.yml.
  private let appURL = URL(string: Bundle.main.object(forInfoDictionaryKey: "BoomtchikWebAppURL") as! String)!

  deinit {
    wakeLockPoll?.invalidate()
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = Self.paper

    let contentController = WKUserContentController()
    // webmidi-shim emulates the Web MIDI API WebKit doesn't have, and talks
    // back through the message handler registered just below; wakelock-shim
    // replaces the screen wake lock WebKit refuses to grant in a WKWebView,
    // and is read back by polling (see README, "Keeping the screen on").
    // An app without them launches and shows the game, deaf to the kit: a
    // shim missing from the bundle is a build to stop, not to ship.
    for name in ["webmidi-shim", "wakelock-shim"] {
      guard let shimURL = Bundle.main.url(forResource: name, withExtension: "js"),
        let shim = try? String(contentsOf: shimURL) else { fatalError("\(name).js is not in the bundle") }
      contentController.addUserScript(
        WKUserScript(source: shim, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
    contentController.add(WeakScriptMessageHandler(self), name: "midiBridge")

    let configuration = WKWebViewConfiguration()
    configuration.userContentController = contentController
    // A hit on the kit is not a gesture to WebKit: sound the game starts on
    // one must not wait for a finger on the glass.
    configuration.mediaTypesRequiringUserActionForPlayback = []

    webView = WKWebView(frame: .zero, configuration: configuration)
    #if DEBUG
    if #available(iOS 16.4, *) {
      webView.isInspectable = true
    }
    #endif
    webView.navigationDelegate = self
    // Transparent until the page has drawn, over the same colour as the page.
    webView.isOpaque = false
    webView.backgroundColor = .clear
    // The page fills the screen and keeps clear of the notch and the home
    // indicator by itself (viewport-fit=cover and safe-area insets in
    // styles.css), so the webview goes edge to edge and adds no inset of its
    // own. Nor does the page scroll: without the bounce, a finger that drags
    // across the menu does not drag the game with it.
    webView.scrollView.contentInsetAdjustmentBehavior = .never
    webView.scrollView.bounces = false
    webView.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(webView)
    view.addSubview(loadFailureView)
    for subview in [webView!, loadFailureView] {
      NSLayoutConstraint.activate([
        subview.topAnchor.constraint(equalTo: view.topAnchor),
        subview.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        subview.leadingAnchor.constraint(equalTo: view.leadingAnchor),
        subview.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      ])
    }

    NotificationCenter.default.addObserver(
      self, selector: #selector(appDidBecomeActive),
      name: UIApplication.didBecomeActiveNotification, object: nil)

    startPollingWakeLock()

    // The request first: it is on its way while CoreMIDI is set up.
    loadWebApp()

    midiBridge.delegate = self
    midiBridge.start()
  }

  // MARK: - Loading the game

  private func loadWebApp() {
    webView.load(URLRequest(url: appURL))
  }

  @objc private func appDidBecomeActive() {
    // Coming back to a failure screen is the moment the connection has often
    // just been fixed — in Settings — so spend the reload rather than making
    // the button the only way forward.
    if !loadFailureView.isHidden { loadWebApp() }
    // iOS restored the idle timer while the app was away and re-applies this
    // flag as it stands on the way back; the page may have changed since it
    // was last polled, and the next tick is up to ten seconds off.
    refreshScreenAwake()
  }

  /// In French, like the game; and to the grown-up, who is the one to fix a
  /// connection.
  private func makeLoadFailureView() -> UIView {
    let title = UILabel()
    title.text = "Boomtchik n’a pas pu se charger"
    title.font = .preferredFont(forTextStyle: .headline)
    title.adjustsFontForContentSizeCategory = true

    let body = UILabel()
    body.text = "Vérifie la connexion à Internet, puis réessaie."
    body.font = .preferredFont(forTextStyle: .body)
    body.adjustsFontForContentSizeCategory = true
    body.textColor = .secondaryLabel

    for label in [title, body] {
      label.textAlignment = .center
      label.numberOfLines = 0
    }

    var config = UIButton.Configuration.filled()
    config.title = "Réessayer"
    config.cornerStyle = .capsule
    let retry = UIButton(
      configuration: config,
      primaryAction: UIAction { [weak self] _ in self?.loadWebApp() })

    let stack = UIStackView(arrangedSubviews: [title, body, retry])
    stack.axis = .vertical
    stack.alignment = .center
    stack.spacing = 12
    stack.setCustomSpacing(24, after: body)
    stack.translatesAutoresizingMaskIntoConstraints = false

    let container = UIView()
    container.backgroundColor = Self.paper
    container.isHidden = true
    container.translatesAutoresizingMaskIntoConstraints = false
    container.addSubview(stack)
    NSLayoutConstraint.activate([
      stack.centerXAnchor.constraint(equalTo: container.centerXAnchor),
      stack.centerYAnchor.constraint(equalTo: container.centerYAnchor),
      stack.leadingAnchor.constraint(greaterThanOrEqualTo: container.leadingAnchor, constant: 32),
      stack.trailingAnchor.constraint(lessThanOrEqualTo: container.trailingAnchor, constant: -32),
    ])
    return container
  }

  // MARK: - Bluetooth MIDI pairing

  /// Presented at the page's request: shim `pairBluetooth()` → `{type: 'pair'}`.
  ///
  /// Nothing is made unless it can be shown. `present` fails quietly when a
  /// sheet is already up, and a CABTMIDICentralViewController freed without
  /// ever having been on screen takes the app down: its dealloc removes a KVO
  /// observer it never added (seen in Arabesque, which this wrapper comes
  /// from).
  private func presentBluetoothMIDIPairing() {
    guard presentedViewController == nil, view.window != nil else { return }
    let central = CABTMIDICentralViewController()
    central.navigationItem.rightBarButtonItem = UIBarButtonItem(
      barButtonSystemItem: .done, target: self, action: #selector(dismissPairing))
    let navigation = UINavigationController(rootViewController: central)
    navigation.modalPresentationStyle = .formSheet
    inputsBeforePairing = currentInputIDs()
    pairingSheet = navigation
    present(navigation, animated: true)
  }

  /// Closes the sheet once the kit paired in it has connected, which is the
  /// tap on Done the grown-up would otherwise spend on a screen that has
  /// nothing left to say. Only an input that was not there when the sheet went
  /// up counts: the list also changes when a device drops.
  private func dismissPairingIfKitArrived() {
    guard let sheet = pairingSheet, presentedViewController === sheet,
      !currentInputIDs().subtracting(inputsBeforePairing).isEmpty else { return }
    dismissPairing()
  }

  /// CoreMIDI's own virtual endpoint is filtered out by portInfos(), which
  /// matters here: iOS creates it when Bluetooth MIDI Central opens, so
  /// without that filter the sheet would close itself as it appeared.
  private func currentInputIDs() -> Set<Int32> {
    Set(midiBridge.portInfos().filter { $0.type == "input" }.map(\.id))
  }

  @objc private func dismissPairing() {
    pairingSheet = nil
    dismiss(animated: true)
  }

  // MARK: - Native -> JS

  private func pushPorts() {
    let ports = midiBridge.portInfos().map { ["id": String($0.id), "name": $0.name, "type": $0.type] }
    guard let data = try? JSONSerialization.data(withJSONObject: ports),
      let json = String(data: data, encoding: .utf8) else { return }
    evaluate("window.__boomtchikMIDI && window.__boomtchikMIDI.setPorts(\(json))")
  }

  // MARK: - Keeping the screen on

  /// Asks the page whether it is holding a screen wake lock — the only thing
  /// that knows when the screen is watched rather than touched (see README,
  /// "Keeping the screen on"). Asking rather than being told is the point: a
  /// document replaced by a reload never gets to give its lock back, and a
  /// single message missed that way would leave the iPad lit until the app is
  /// killed.
  ///
  /// iOS applies the flag only while the app is in the foreground, and restores
  /// normal behaviour by itself once it isn't.
  private func refreshScreenAwake() {
    webView.evaluateJavaScript("!!(window.__boomtchikWakeLock && window.__boomtchikWakeLock.held)") { result, _ in
      UIApplication.shared.isIdleTimerDisabled = (result as? Bool) ?? false
    }
  }

  /// Ten seconds is nothing against an Auto-Lock counted in minutes: the lock
  /// the game takes on its first tap is seen long before the idle timer could
  /// have fired. The timer is idle while the app is suspended and picks up on
  /// its own afterwards, with `appDidBecomeActive` covering the gap.
  private func startPollingWakeLock() {
    wakeLockPoll = Timer.scheduledTimer(withTimeInterval: 10, repeats: true) { [weak self] _ in
      self?.refreshScreenAwake()
    }
  }

  private func evaluate(_ script: String) {
    webView.evaluateJavaScript(script) { _, error in
      if let error { print("Boomtchik: JS error — \(error)") }
    }
  }
}

// MARK: - MIDIBridgeDelegate

extension ViewController: MIDIBridgeDelegate {
  func midiBridge(_ bridge: MIDIBridge, didReceive bytes: [UInt8], fromSource id: Int32, playedAt: Double) {
    evaluate("window.__boomtchikMIDI && window.__boomtchikMIDI.receiveMIDI('\(id)', \(bytes), \(playedAt))")
  }

  func midiBridgePortsChanged(_ bridge: MIDIBridge) {
    pushPorts()
    dismissPairingIfKitArrived()
  }
}

// MARK: - JS -> native

extension ViewController: WKScriptMessageHandler {
  func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let body = message.body as? [String: Any] else { return }
    switch body["type"] as? String {
    case "ready":
      pushPorts()
    case "pair":
      presentBluetoothMIDIPairing()
    case "send":
      guard let idString = body["id"] as? String, let id = Int32(idString),
        let data = body["data"] as? [Any] else { return }
      midiBridge.send(data.compactMap { ($0 as? NSNumber)?.uint8Value }, toDestination: id)
    default:
      break
    }
  }
}

// MARK: - Navigation: keep the game in the webview, open the rest in Safari,
// and say so when nothing loads at all

extension ViewController: WKNavigationDelegate {
  func webView(
    _ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    if navigationAction.navigationType == .linkActivated,
      let url = navigationAction.request.url,
      url.host != appURL.host {
      UIApplication.shared.open(url)
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  /// Hidden on commit rather than on didStartProvisionalNavigation: a retry that
  /// fails again would otherwise flash the blank webview in between.
  func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
    loadFailureView.isHidden = true
  }

  func webView(
    _ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error
  ) {
    showLoadFailure(error)
  }

  func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
    showLoadFailure(error)
  }

  private func showLoadFailure(_ error: Error) {
    // A cancelled load is routine — a new navigation superseding the one in
    // flight reports it, and so does tapping Retry twice. Nothing failed.
    guard (error as NSError).code != NSURLErrorCancelled else { return }
    print("Boomtchik: loading \(appURL) failed — \(error.localizedDescription)")
    loadFailureView.isHidden = false
  }
}

/// WKUserContentController retains its message handlers strongly; this proxy
/// avoids the resulting retain cycle with the view controller.
private final class WeakScriptMessageHandler: NSObject, WKScriptMessageHandler {
  private weak var target: WKScriptMessageHandler?

  init(_ target: WKScriptMessageHandler) {
    self.target = target
  }

  func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
    target?.userContentController(userContentController, didReceive: message)
  }
}
