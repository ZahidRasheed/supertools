import Carbon
import ClipCore
import Foundation

final class HotKeyManager {
    private struct Entry {
        let ref: EventHotKeyRef
        let vaultId: String
    }

    /// Keyed by hotkey id, because macOS can refuse a shortcut and leave a gap.
    private var entries: [Int: Entry] = [:]
    private var handler: EventHandlerRef?
    private var onVaultHotKey: ((String) -> Void)?

    init() {
        installHandler()
    }

    deinit {
        unregisterAll()
        if let handler {
            RemoveEventHandler(handler)
        }
    }

    func onHotKey(_ handler: @escaping (String) -> Void) {
        onVaultHotKey = handler
    }

    func register(vaults: [Vault], enabled: Bool) {
        unregisterAll()
        guard enabled else { return }

        for (index, vault) in vaults.enumerated() {
            guard let shortcut = vault.shortcut ?? VaultShortcut.defaultForIndex(index) else { continue }
            var ref: EventHotKeyRef?
            let hotKeyID = EventHotKeyID(signature: OSType(0x434C5052), id: UInt32(index))
            let status = RegisterEventHotKey(
                shortcut.keyCode,
                shortcut.carbonModifiers,
                hotKeyID,
                GetApplicationEventTarget(),
                0,
                &ref
            )
            if status == noErr, let ref {
                entries[index] = Entry(ref: ref, vaultId: vault.id)
            }
        }
    }

    func vaultId(forHotKey id: Int) -> String? {
        entries[id]?.vaultId
    }

    private func unregisterAll() {
        for entry in entries.values {
            UnregisterEventHotKey(entry.ref)
        }
        entries.removeAll()
    }

    private func installHandler() {
        var eventType = EventTypeSpec(
            eventClass: OSType(kEventClassKeyboard),
            eventKind: UInt32(kEventHotKeyPressed)
        )

        let callback: EventHandlerUPP = { _, event, userData -> OSStatus in
            guard let userData, let event else { return OSStatus(eventNotHandledErr) }
            let manager = Unmanaged<HotKeyManager>.fromOpaque(userData).takeUnretainedValue()

            var hotKeyID = EventHotKeyID()
            let status = GetEventParameter(
                event,
                EventParamName(kEventParamDirectObject),
                EventParamType(typeEventHotKeyID),
                nil,
                MemoryLayout<EventHotKeyID>.size,
                nil,
                &hotKeyID
            )
            guard status == noErr else { return status }

            guard let vaultId = manager.vaultId(forHotKey: Int(hotKeyID.id)) else { return noErr }
            DispatchQueue.main.async {
                manager.onVaultHotKey?(vaultId)
            }
            return noErr
        }

        InstallEventHandler(
            GetApplicationEventTarget(),
            callback,
            1,
            &eventType,
            Unmanaged.passUnretained(self).toOpaque(),
            &handler
        )
    }
}
