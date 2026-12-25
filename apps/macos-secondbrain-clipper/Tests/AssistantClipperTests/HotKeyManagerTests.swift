@testable import AssistantClipper
import ClipCore
import XCTest

final class HotKeyManagerTests: XCTestCase {
    /// Regression: when one shortcut could not be registered, the vaults after it got each other's shortcuts.
    func testARefusedShortcutDoesNotShiftTheOthers() {
        let allModifiers: UInt32 = 256 | 512 | 2048 | 4096
        let f18 = VaultShortcut(keyCode: 79, carbonModifiers: allModifiers)
        let f19 = VaultShortcut(keyCode: 80, carbonModifiers: allModifiers)
        let f20 = VaultShortcut(keyCode: 90, carbonModifiers: allModifiers)
        let vaults = [("a", f18), ("same as a", f18), ("c", f19), ("d", f20)].map {
            Vault(id: $0.0, name: $0.0, path: "", shortcut: $0.1)
        }

        let manager = HotKeyManager()
        manager.register(vaults: vaults, enabled: true)
        XCTAssertEqual((0..<4).map { manager.vaultId(forHotKey: $0) }, ["a", nil, "c", "d"])

        manager.register(vaults: vaults, enabled: false)
        XCTAssertNil(manager.vaultId(forHotKey: 0))
    }
}
