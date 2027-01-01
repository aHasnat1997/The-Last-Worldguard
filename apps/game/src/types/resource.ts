/** Something a planet can own, stake or spend. */
export type ResourceKind = "food" | "medicine" | "money" | "coins";

/** How much of every resource the player owns. */
export type ResourceBalance = Readonly<Record<ResourceKind, number>>;

/** An amount of some resources, such as a price or a stake. */
export type ResourceAmounts = Readonly<Partial<Record<ResourceKind, number>>>;
