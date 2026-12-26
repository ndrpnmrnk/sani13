export const buf = n => fetch('/A/' + n).then(r => r.arrayBuffer()); export const grab = n => fetch('/A/' + n);
