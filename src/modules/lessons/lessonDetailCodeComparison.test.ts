import { formatCode } from './lessonDetailCodeComparison';

it('formats every supported lesson language', async () => {
  const out = {
    html: await formatCode('<!DOCTYPE html><html><body><p>Hi</p></body></html>', 'html'),
    css: await formatCode('p{color:red}', 'css'),
    js: await formatCode('function a(x){return x}', 'js'),
    php: await formatCode('<?php echo "a"; ?>', 'php'),
    java: await formatCode('public class A{public static void main(String[] args){System.out.println("x");}}', 'java'),
    broken: await formatCode('function (', 'js'),
  };
  expect(out.html).toContain('<!DOCTYPE html>');
  expect(out.css).toBe('p {\n    color: red;\n}\n');
  expect(out.js).toBe('function a(x) {\n    return x;\n}\n');
  expect(out.php).toContain('echo "a";');
  expect(out.java).toContain('public class A {');
  expect(out.broken).toBe('function (');
});
