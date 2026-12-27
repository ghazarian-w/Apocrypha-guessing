// Translation dictionary shape. Values are either a string (a leaf) or another
// nested dictionary, so `t("a.b.c")` traverses the nested structure.
export interface TranslationDict {
  [key: string]: string | TranslationDict;
}
