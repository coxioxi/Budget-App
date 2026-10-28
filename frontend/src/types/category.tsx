export type HexColor = `#${string}`;

export type Category = {
    id: string;
    name: string;
    color?: HexColor | SerializedColor | null;
}

// How the backend's java.awt.Color is serialized by Jackson.
export type SerializedColor = {
    red: number;
    green: number;
    blue: number;
}