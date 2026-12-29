const numberFormatter = new Intl.NumberFormat("es-ES");

export function formatValue(value, unit = "") {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const formatted = numberFormatter.format(value);
  return unit === "º" ? `${formatted}º` : formatted;
}

export function getRankedGames(games = []) {
  return games
    .filter((game) => game && typeof game.name === "string" && Number.isFinite(game.hours))
    .slice()
    .sort((first, second) => second.hours - first.hours)
    .map((game, index) => ({ ...game, displayRank: game.rank ?? index + 1 }));
}

export function getLeastPlayedGames(games = [], count = 10) {
  return games
    .filter((game) => game && typeof game.name === "string" && Number.isFinite(game.hours))
    .slice()
    .sort((first, second) => first.hours - second.hours)
    .slice(0, count)
    .map((game, index) => ({ ...game, displayRank: game.rank ?? index + 1 }));
}
