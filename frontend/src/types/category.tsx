export type HexColor = `#${string}`;

export type Category = {
    id: string;
    name: string;
    color?: HexColor | SerializedColor | null;
    // Position in the user's list (0 = first); null for older categories.
    displayOrder?: number | null;
}

// How the backend's java.awt.Color is serialized by Jackson.
export type SerializedColor = {
    red: number;
    green: number;
    blue: number;
}