// Chép supabase/schema.sql vào lib/schema-sql.ts để nút "Copy SQL" trong Admin luôn khớp file gốc
import { readFileSync, writeFileSync } from 'node:fs'
const sql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8')
writeFileSync(new URL('../lib/schema-sql.ts', import.meta.url), '// Tự sinh từ supabase/schema.sql, đừng sửa tay\nexport const SCHEMA_SQL = ' + JSON.stringify(sql) + '\n')
