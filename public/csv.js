// Parse quoted CSV fields, including escaped quotes and embedded line breaks.
export function parseCsv(input) {
  const text = String(input).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], value = '', quoted = false, closed = false, started = false, line = 1;
  const finishField = () => { row.push(value); value = ''; closed = false; };
  const finishRow = () => {
    if (started) { finishField(); rows.push(row); }
    row = []; value = ''; closed = false; started = false;
  };
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { value += '"'; i++; }
        else { quoted = false; closed = true; }
      } else {
        value += char;
        if (char === '\n' || (char === '\r' && text[i + 1] !== '\n')) line++;
      }
      continue;
    }
    if (char === ',') { started = true; finishField(); }
    else if (char === '\r' || char === '\n') {
      finishRow();
      if (char === '\r' && text[i + 1] === '\n') i++;
      line++;
    } else if (closed) {
      throw new Error('第 ' + line + ' 行：引号结束后应为逗号或换行');
    } else if (char === '"') {
      if (value) throw new Error('第 ' + line + ' 行：字段内的引号需要转义');
      quoted = true; started = true;
    } else { value += char; started = true; }
  }
  if (quoted) throw new Error('第 ' + line + ' 行：引号未闭合');
  finishRow();
  return rows;
}

export function encodeCsv(rows) {
  return rows.map(row => row.map(value => {
    let cell = String(value ?? '');
    if (/^\s*[=+@-]/.test(cell)) cell = "'" + cell;
    return '"' + cell.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
}
