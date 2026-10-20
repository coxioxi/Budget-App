export type HexColor = `#${string}`;

export type Category = {
    id: string;
    name: string;
    color?: HexColor;
}