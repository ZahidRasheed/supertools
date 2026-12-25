import Foundation

public struct Vault: Codable, Identifiable, Equatable {
    public var id: String
    public var name: String
    public var path: String
    public var clippingsFolder: String
    /// Optional override. When nil, vault index maps to ⌃⌥1–9.
    public var shortcut: VaultShortcut?

    public init(
        id: String = UUID().uuidString,
        name: String,
        path: String,
        clippingsFolder: String = "Clippings",
        shortcut: VaultShortcut? = nil
    ) {
        self.id = id
        self.name = name
        self.path = path
        self.clippingsFolder = clippingsFolder
        self.shortcut = shortcut
    }

    public init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        id = try values.decodeIfPresent(String.self, forKey: .id) ?? UUID().uuidString
        name = try values.decodeIfPresent(String.self, forKey: .name) ?? "Vault"
        path = try values.decodeIfPresent(String.self, forKey: .path) ?? ""
        clippingsFolder = try values.decodeIfPresent(String.self, forKey: .clippingsFolder) ?? "Clippings"
        shortcut = try values.decodeIfPresent(VaultShortcut.self, forKey: .shortcut)
    }
}

public struct VaultShortcut: Codable, Equatable {
    public var keyCode: UInt32
    public var carbonModifiers: UInt32

    public init(keyCode: UInt32, carbonModifiers: UInt32) {
        self.keyCode = keyCode
        self.carbonModifiers = carbonModifiers
    }

    private static let digitKeyCodes: [UInt32] = [18, 19, 20, 21, 23, 22, 26, 28, 25]
    // Carbon's cmdKey, shiftKey, optionKey and controlKey, in the order macOS shows them.
    private static let modifierSymbols: [(flag: UInt32, symbol: String)] = [
        (4096, "⌃"), (2048, "⌥"), (512, "⇧"), (256, "⌘"),
    ]

    /// ⌃⌥1 through ⌃⌥9. Not ⌘⇧, because macOS takes ⌘⇧3 to ⌘⇧6 for screenshots.
    public static func defaultForIndex(_ index: Int) -> VaultShortcut? {
        guard digitKeyCodes.indices.contains(index) else { return nil }
        return VaultShortcut(keyCode: digitKeyCodes[index], carbonModifiers: 4096 | 2048)
    }

    public var displayLabel: String {
        guard let index = Self.digitKeyCodes.firstIndex(of: keyCode) else { return "Custom" }
        let modifiers = Self.modifierSymbols.filter { carbonModifiers & $0.flag != 0 }.map(\.symbol)
        return modifiers.joined() + "\(index + 1)"
    }
}

public struct VaultConfig: Codable {
    public var version: Int = 1
    public var defaultVaultId: String = ""
    public var vaults: [Vault] = []

    public init(version: Int = 1, defaultVaultId: String = "", vaults: [Vault] = []) {
        self.version = version
        self.defaultVaultId = defaultVaultId
        self.vaults = vaults
    }

    public init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        version = try values.decodeIfPresent(Int.self, forKey: .version) ?? 1
        defaultVaultId = try values.decodeIfPresent(String.self, forKey: .defaultVaultId) ?? ""
        vaults = try values.decodeIfPresent([Vault].self, forKey: .vaults) ?? []
    }
}

public struct ClipperPreferences: Codable {
    public var launchAtLogin: Bool = true
    public var showFloatingToolbar: Bool = true
    public var globalShortcutsEnabled: Bool = true

    public init(
        launchAtLogin: Bool = true,
        showFloatingToolbar: Bool = true,
        globalShortcutsEnabled: Bool = true
    ) {
        self.launchAtLogin = launchAtLogin
        self.showFloatingToolbar = showFloatingToolbar
        self.globalShortcutsEnabled = globalShortcutsEnabled
    }

    public init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        launchAtLogin = try values.decodeIfPresent(Bool.self, forKey: .launchAtLogin) ?? true
        showFloatingToolbar = try values.decodeIfPresent(Bool.self, forKey: .showFloatingToolbar) ?? true
        globalShortcutsEnabled = try values.decodeIfPresent(Bool.self, forKey: .globalShortcutsEnabled) ?? true
    }
}

public struct ClipContext {
    public var text: String
    public var pageTitle: String
    public var pageUrl: String

    public init(text: String, pageTitle: String, pageUrl: String) {
        self.text = text
        self.pageTitle = pageTitle
        self.pageUrl = pageUrl
    }
}

public enum VaultColors {
    public static let palette: [String] = [
        "#5b8def", "#6dd4a0", "#f0a060", "#f07178",
        "#b48def", "#60c0f0", "#e879a8", "#85c88a",
    ]

    public static func color(at index: Int) -> String {
        palette[index % palette.count]
    }

    public static func initial(for name: String) -> String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let ch = trimmed.first else { return "V" }
        return String(ch).uppercased()
    }
}
