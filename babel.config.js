@@ .. @@
 module.exports = function (api) {
   api.cache(true);
   return {
     presets: [
       ['babel-preset-expo', { 
-        jsxImportSource: undefined,
+        jsxRuntime: 'automatic',
         lazyImports: true,
         native: {
           disableImportExportTransform: true,
         },
       }],
     ],