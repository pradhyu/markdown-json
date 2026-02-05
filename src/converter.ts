import MarkdownIt from 'markdown-it';
import lodash from 'lodash';
import jsyaml from 'js-yaml';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

export interface ConversionResult {
    json: string;
    isValid: boolean;
    errors?: string[];
}

export class MarkdownToJsonConverter {
    private md: MarkdownIt;
    private ajv: Ajv;

    constructor() {
        this.md = new MarkdownIt();
        this.ajv = new Ajv({ allErrors: true, strict: false });
        addFormats(this.ajv);
    }

    public convert(markdown: string): ConversionResult {
        const tokens = this.md.parse(markdown, {});
        let data: any = {};
        let defaults: any = {};
        let schema: any = null;

        // 1. Extract defaults and schema from YAML frontmatter
        const frontmatterMatch = markdown.match(/^---\n([\s\S]*?)\n---/);
        if (frontmatterMatch) {
            try {
                const config: any = jsyaml.load(frontmatterMatch[1]) || {};
                schema = config.schema;
                // Remove schema from defaults to avoid polluting the data
                delete config.schema;
                defaults = config;
            } catch (e) {
                console.error('Error parsing frontmatter:', e);
            }
        }

        // 2. Parse tables
        const tables = this.parseTables(tokens);

        if (tables.length > 0) {
            data = this.processTables(tokens, tables, defaults);
        } else {
            data = defaults;
        }

        const result: ConversionResult = {
            json: JSON.stringify(data, null, 2),
            isValid: true
        };

        // 3. Optional Schema Validation
        if (schema) {
            try {
                const validate = this.ajv.compile(schema);
                const valid = validate(data);
                if (!valid) {
                    result.isValid = false;
                    result.errors = validate.errors?.map((err: any) => `${err.instancePath} ${err.message}`);
                }
            } catch (e: any) {
                result.isValid = false;
                result.errors = [`Schema Error: ${e.message}`];
            }
        }

        return result;
    }

    private parseTables(tokens: any[]): any[] {
        const tables: any[] = [];
        let currentTable: any = null;

        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            if (token.type === 'table_open') {
                currentTable = { header: [], rows: [], tokenIndex: i };
            } else if (token.type === 'table_close') {
                tables.push(currentTable);
                currentTable = null;
            } else if (currentTable) {
                if (token.type === 'tr_open') {
                    const row: string[] = [];
                    i++; // skip tr_open
                    while (tokens[i].type !== 'tr_close') {
                        if (tokens[i].type === 'th_open' || tokens[i].type === 'td_open') {
                            i++; // skip open
                            // The content is usually in an inline token
                            if (tokens[i].type === 'inline') {
                                row.push(tokens[i].content);
                            } else {
                                row.push('');
                            }
                            i++; // skip inline
                            i++; // skip close
                        } else {
                            i++;
                        }
                    }
                    if (currentTable.header.length === 0) {
                        currentTable.header = row;
                    } else {
                        currentTable.rows.push(row);
                    }
                }
            }
        }
        return tables;
    }

    private processTables(tokens: any[], tables: any[], globalDefaults: any): any {
        const result: any = {};

        tables.forEach((table, index) => {
            // Find preceding header for naming the table
            let tableName = `table${index + 1}`;
            for (let i = table.tokenIndex - 1; i >= 0; i--) {
                if (tokens[i].type === 'heading_open') {
                    // The next token should be inline with the title
                    if (tokens[i + 1] && tokens[i + 1].type === 'inline') {
                        tableName = lodash.camelCase(tokens[i + 1].content);
                    }
                    break;
                }
            }

            const data = table.rows.map((row: string[]) => {
                const item = lodash.cloneDeep(globalDefaults);
                table.header.forEach((header: string, colIndex: number) => {
                    const value = this.parseValue(row[colIndex]);
                    this.setDeepValue(item, header, value);
                });
                return item;
            });

            result[tableName] = data;
        });

        return result;
    }

    private parseValue(val: string): any {
        if (!val) {
            return null;
        }
        val = val.trim();
        if (val.toLowerCase() === 'true') {
            return true;
        }
        if (val.toLowerCase() === 'false') {
            return false;
        }
        if (!isNaN(Number(val)) && val !== '') {
            return Number(val);
        }
        // Check if it's already a JSON string
        if ((val.startsWith('{') && val.endsWith('}')) || (val.startsWith('[') && val.endsWith(']'))) {
            try {
                return JSON.parse(val);
            } catch (e) {
                return val;
            }
        }
        return val;
    }

    private setDeepValue(obj: any, path: string, value: any) {
        // Handle array notation in path like items[]
        if (path.endsWith('[]')) {
            const realPath = path.slice(0, -2);
            const existing = lodash.get(obj, realPath);
            if (Array.isArray(existing)) {
                existing.push(value);
            } else {
                lodash.set(obj, realPath, [value]);
            }
        } else {
            lodash.set(obj, path, value);
        }
    }
}
