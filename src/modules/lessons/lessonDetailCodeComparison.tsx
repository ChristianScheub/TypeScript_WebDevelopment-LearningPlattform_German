import React, { useEffect, useState } from "react";
import { Card } from 'react-bootstrap';
import { js as beautify } from "js-beautify";
import * as prettier from "prettier/standalone";
import * as parserHtml from "prettier/plugins/html";
import * as parserBabel from "prettier/plugins/babel";
import * as parserEstree from "prettier/plugins/estree";
import * as parserCss from "prettier/plugins/postcss";
import phpPlugin from "@prettier/plugin-php/standalone";
import javaToJavascript from "java-to-javascript";
import { CodeDiff } from "./monacoEditors";



interface CodeComparisonProps {
  similarity: number | null;
  lessonLanguage: string;
  codeSolution: string;
  code: string;
  showCodeSolution: boolean;
}

// Without an explicit version the PHP plugin looks for a composer.json on disk,
// which fails in the browser. 8.5 is what it would fall back to.
const phpOptions = { phpVersion: "8.5" };

export async function formatCode(code: string, language: string): Promise<string> {
  try {
    let parser;
    // Determine the parser based on the language
    switch (language) {
      case "html":
      case "htmlCss":
      case "htmlJs":
      case "htmlCssJs":
        parser = "html";
        break;
      case "css":
        parser = "css";
        break;
      case "js":
        parser = "babel";
        break;
      case "java":
        parser = "java";
        break;
      case "php":
        parser = "php";
        code = code.replace("<?php", "<?php\n");
        const lastIndex = code.lastIndexOf("?>");
        code = `${code.slice(0, lastIndex)}\n${code.slice(lastIndex)}`;
        break;
      case "csharp":
        parser = "csharp";
        break;
      default:
        // fallback to HTML if language is not recognized
        parser = "html";
    }

    if (parser === "java") {
      const formattedJavaCode1 = beautify(code, {
        indent_size: 2,
        indent_with_tabs: false,
        eol: "\n",
        preserve_newlines: true,
        brace_style: "collapse",
        space_in_empty_paren: true,
        keep_array_indentation: true,
      });
      console.log(formattedJavaCode1);
      const jsString = javaToJavascript(formattedJavaCode1);
      console.log(jsString);
      return formattedJavaCode1;
    }

    const formatted = await prettier.format(code, {
      parser: parser,
      plugins: [parserHtml, parserBabel, parserEstree, parserCss, phpPlugin],
      // Prettier 3 defaults to "all"; the lessons are shown without trailing commas in calls.
      trailingComma: "es5",
      // Solutions are shown with four spaces, the indentation the lessons use.
      tabWidth: 4,
      ...phpOptions,
    });
    // Prettier 3 lowercases the doctype. Keep the spelling the lessons teach, otherwise
    // the comparison marks a correctly typed "<!DOCTYPE html>" as a difference.
    return code.includes("<!DOCTYPE")
      ? formatted.replace("<!doctype", "<!DOCTYPE")
      : formatted;
  } catch (error) {
    console.error("Fehler beim Formatieren des Codes:", error);
    return code;
  }
}

const CodeComparison: React.FC<CodeComparisonProps> = ({
  similarity,
  lessonLanguage,
  codeSolution,
  showCodeSolution,
  code,
}) => {
  const [formattedCorrectAnswer, setFormattedCorrectAnswer] = useState("");

  useEffect(() => {
    if (!showCodeSolution) {
      return;
    }
    let outdated = false;
    formatCode(codeSolution, lessonLanguage).then((formatted) => {
      if (!outdated) {
        setFormattedCorrectAnswer(formatted);
      }
    });
    return () => {
      outdated = true;
    };
  }, [codeSolution, lessonLanguage, showCodeSolution]);

  if (
    showCodeSolution === false
  ) {
    return null;
  }

  const isCorrect = (similarity ?? 0) >= 85;

  return (
    <Card style={{ width: '100vw', marginTop: "5vw" }}>
      <Card.Header as="h2">Lösung</Card.Header>
      <Card.Body style={{ height: 'auto' }}>
        <div className={`alert ${isCorrect ? "alert-success" : "alert-danger"}`} role="alert">
          Ihr Code ist zu {(similarity ?? 0).toFixed(2)}% korrekt!{" "}
          {isCorrect ? "Glückwunsch!" : "Versuchen Sie es erneut."}
        </div>
        <Card.Text>
          Hier wird die Lösung (links) mit Ihrem Code (rechts) verglichen.
        </Card.Text>
        <CodeDiff
          language={lessonLanguage}
          original={formattedCorrectAnswer}
          modified={code}
        />
      </Card.Body>
    </Card>
  );
}

export default CodeComparison;
