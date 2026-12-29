const dataFiles = {
  profile: "../data/profile.json",
  statistics: "../data/statistics.json",
  games: "../data/games.json",
  awards: "../assets/premios.csv",
  moments: "../data/moments.json",
  community: "../data/community.json",
  letter: "../data/letter.json",
  expedientes: "../data/expedientes.json",
  specials: "../data/especiales.json"
};

function parseCsvRows(source) {
  const text = source.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === "\"" && text[index + 1] === "\"") {
        field += "\"";
        index += 1;
      } else if (character === "\"") {
        quoted = false;
      } else {
        field += character;
      }
      continue;
    }

    if (character === "\"" && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error("El CSV de premios contiene un campo entre comillas sin cerrar.");
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function parseAwardsCsv(source) {
  if (typeof source !== "string") {
    throw new TypeError("El contenido de premios.csv debe ser texto.");
  }

  const [headerRow, ...dataRows] = parseCsvRows(source);
  if (!headerRow) throw new Error("El CSV de premios está vacío.");
  const headers = headerRow.map((header) => header.trim().toLocaleLowerCase());
  const requiredHeaders = ["seccion", "categoria", "descripcion", "opciones", "ganador"];
  const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header));
  if (missingHeaders.length) {
    throw new Error(`Faltan columnas en premios.csv: ${missingHeaders.join(", ")}.`);
  }

  const column = Object.fromEntries(requiredHeaders.map((header) => [header, headers.indexOf(header)]));
  const items = dataRows
    .filter((row) => row.some((value) => value.trim()))
    .map((row, index) => {
      const value = (name) => (row[column[name]] || "").trim();
      const section = value("seccion");
      const category = value("categoria");
      if (!section || !category) {
        throw new Error(`Faltan la sección o la categoría en la fila ${index + 2} de premios.csv.`);
      }

      return {
        section,
        category,
        description: value("descripcion"),
        finalistas: value("opciones").split("|").map((option) => option.trim()).filter(Boolean),
        ganador: value("ganador") || "Por definir"
      };
    });

  return { title: "Premios de la comunidad", items };
}

export async function loadWrappedData() {
  const entries = await Promise.all(
    Object.entries(dataFiles).map(async ([key, path]) => {
      const response = await fetch(new URL(path, import.meta.url));
      if (!response.ok) {
        throw new Error(`No se pudo cargar ${path} (${response.status}).`);
      }
      const data = key === "awards"
        ? parseAwardsCsv(await response.text())
        : await response.json();
      return [key, data];
    })
  );

  return Object.fromEntries(entries);
}
