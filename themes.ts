export type Theme = {
  title: string;
  ground: "snow" | "river" | "mountain" | "grove" | "mist";
  building: "shrine" | "town" | "pavilion" | "pagoda" | "bridge";
  plant:
    | "pine"
    | "plum"
    | "willow"
    | "cherry"
    | "oak"
    | "hydrangea"
    | "maple"
    | "reed";
  color: string;
  motion: "snow" | "petal" | "rain" | "leaf" | "firefly" | "moon";
};
export const themes: Theme[] = [
  {
    title: "初雪の社",
    ground: "snow",
    building: "shrine",
    plant: "pine",
    color: "#746f61",
    motion: "snow",
  },
  {
    title: "梅の路地",
    ground: "mist",
    building: "town",
    plant: "plum",
    color: "#a43c32",
    motion: "petal",
  },
  {
    title: "柳の庭",
    ground: "river",
    building: "bridge",
    plant: "willow",
    color: "#aaa180",
    motion: "leaf",
  },
  {
    title: "花霞の古塔",
    ground: "mist",
    building: "pagoda",
    plant: "cherry",
    color: "#cc887b",
    motion: "petal",
  },
  {
    title: "若葉の参道",
    ground: "grove",
    building: "shrine",
    plant: "oak",
    color: "#85826b",
    motion: "leaf",
  },
  {
    title: "雨の紫陽花",
    ground: "mist",
    building: "pavilion",
    plant: "hydrangea",
    color: "#948182",
    motion: "rain",
  },
  {
    title: "蛍の川辺",
    ground: "river",
    building: "bridge",
    plant: "willow",
    color: "#777661",
    motion: "firefly",
  },
  {
    title: "夏の東屋",
    ground: "grove",
    building: "pavilion",
    plant: "oak",
    color: "#706a50",
    motion: "firefly",
  },
  {
    title: "月と薄",
    ground: "river",
    building: "pavilion",
    plant: "reed",
    color: "#ad916b",
    motion: "moon",
  },
  {
    title: "秋の町家",
    ground: "mountain",
    building: "town",
    plant: "maple",
    color: "#ad633d",
    motion: "leaf",
  },
  {
    title: "紅葉の古塔",
    ground: "mountain",
    building: "pagoda",
    plant: "maple",
    color: "#a43c32",
    motion: "leaf",
  },
  {
    title: "雪明かり",
    ground: "snow",
    building: "town",
    plant: "pine",
    color: "#736d61",
    motion: "snow",
  },
];
