/**
 * 支持 AST 解析的文件扩展名到语言标识的映射
 */
const AST_LANGUAGE_MAP: Record<string, string> = {
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.mjs': 'javascript',
  '.cjs': 'javascript',
  '.py': 'python',
  '.go': 'go',
  '.rs': 'rust',
  '.java': 'java',
  '.c': 'c',
  '.h': 'cpp',
  '.cpp': 'cpp',
  '.cc': 'cpp',
  '.cxx': 'cpp',
  '.hpp': 'cpp',
  '.cs': 'c_sharp',
};

/**
 * 支持纯文本兜底索引的文件扩展名到语言标识的映射
 */
const PLAIN_TEXT_LANGUAGE_MAP: Record<string, string> = {
  '.md': 'markdown',
  '.markdown': 'markdown',
  '.mdx': 'markdown',
  '.json': 'json',
  '.jsonc': 'json',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.toml': 'toml',
  '.xml': 'xml',
  '.svg': 'xml',
  '.html': 'html',
  '.htm': 'html',
  '.css': 'css',
  '.scss': 'scss',
  '.sass': 'sass',
  '.less': 'less',
  '.kt': 'kotlin',
  '.kts': 'kotlin',
  '.gradle': 'gradle',
  '.properties': 'properties',
  '.proto': 'protobuf',
  '.sql': 'sql',
  '.graphql': 'graphql',
  '.gql': 'graphql',
  '.sh': 'shell',
  '.bash': 'shell',
  '.zsh': 'shell',
};

/**
 * 文件扩展名到语言标识的映射
 */
const LANGUAGE_MAP: Record<string, string> = {
  ...AST_LANGUAGE_MAP,
  ...PLAIN_TEXT_LANGUAGE_MAP,
};

/**
 * 允许的文件扩展名白名单
 */
const ALLOWED_EXTENSIONS = new Set(Object.keys(LANGUAGE_MAP));

/**
 * 支持纯文本兜底索引的语言集合
 */
const PLAIN_TEXT_FALLBACK_LANGUAGES = new Set([
  ...Object.values(AST_LANGUAGE_MAP),
  ...Object.values(PLAIN_TEXT_LANGUAGE_MAP),
]);

/**
 * 根据文件路径获取语言标识
 * @param filePath 文件路径
 * @returns 语言标识，如果不在白名单中则返回 unknown
 */
export function getLanguage(filePath: string): string {
  const ext = getFileExtension(filePath);
  return LANGUAGE_MAP[ext] || 'unknown';
}

/**
 * 判断文件是否在允许的扩展名白名单中
 * @param filePath 文件路径
 * @returns 是否允许
 */
export function isAllowedExtension(filePath: string): boolean {
  const ext = getFileExtension(filePath);
  return ALLOWED_EXTENSIONS.has(ext);
}

/**
 * 判断语言是否可以使用纯文本兜底分片
 * @param language 语言标识
 * @returns 是否支持纯文本兜底分片
 */
export function canUsePlainTextFallback(language: string): boolean {
  return PLAIN_TEXT_FALLBACK_LANGUAGES.has(language);
}

/**
 * 获取文件扩展名（包含点）
 * @param filePath 文件路径
 * @returns 扩展名，如 ".ts"
 */
function getFileExtension(filePath: string): string {
  const ext = filePath.split('.').pop();
  return ext ? `.${ext.toLowerCase()}` : '';
}
