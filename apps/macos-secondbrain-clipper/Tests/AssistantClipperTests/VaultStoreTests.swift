@testable import AssistantClipper
import XCTest

@MainActor
final class VaultStoreTests: XCTestCase {
    private var dir: URL!

    override func setUpWithError() throws {
        dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    }

    override func tearDownWithError() throws {
        try FileManager.default.removeItem(at: dir)
    }

    private func write(_ json: String, to name: String) throws {
        try Data(json.utf8).write(to: dir.appendingPathComponent(name))
    }

    /// Never the real login item: that would register the test runner to open at login.
    private func makeStore() -> VaultStore {
        VaultStore(supportDir: dir, setLaunchAtLogin: { _ in })
    }

    private let vaults = #"{"version":1,"defaultVaultId":"a","vaults":[{"id":"a","name":"Notes","path":"/tmp/notes","clippingsFolder":"Clips"}]}"#

    /// Regression: one missing field threw away every other setting.
    func testPreferencesKeepSavedValuesWhenAFieldIsMissing() throws {
        try write(vaults, to: "vaults.json")
        try write(#"{"launchAtLogin":false,"showFloatingToolbar":false}"#, to: "clipper.json")

        let preferences = makeStore().preferences
        XCTAssertFalse(preferences.launchAtLogin)
        XCTAssertFalse(preferences.showFloatingToolbar)
        XCTAssertTrue(preferences.globalShortcutsEnabled)
    }

    func testVaultsLoadWhenOptionalFieldsAreMissing() throws {
        try write(#"{"vaults":[{"id":"a","name":"Notes","path":"/tmp/notes"}]}"#, to: "vaults.json")

        let store = makeStore()
        XCTAssertEqual(store.config.vaults.map(\.path), ["/tmp/notes"])
        XCTAssertEqual(store.config.vaults.map(\.clippingsFolder), ["Clippings"])
        XCTAssertEqual(store.config.defaultVaultId, "a")
        XCTAssertEqual(store.statusMessage, "")
    }

    /// Regression: an unreadable vault list was replaced by an empty one on the next save, without a word.
    func testUnreadableFileIsReportedAndKept() throws {
        let broken = String(vaults.dropLast(3))
        try write(broken, to: "vaults.json")
        try write(#"{"launchAtLogin":false}"#, to: "clipper.json")

        let store = makeStore()
        XCTAssertTrue(store.statusMessage.contains("vaults.unreadable.json"), store.statusMessage)

        store.save()
        let kept = try String(contentsOf: dir.appendingPathComponent("vaults.unreadable.json"), encoding: .utf8)
        XCTAssertEqual(kept, broken)
    }
}
