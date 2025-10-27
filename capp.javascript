import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Delete, Divide, Equal, Plus, Minus, X, Percent, DeleteIcon } from "lucide-react";
import { motion } from "framer-motion";


// Intentionally buggy calculator app
// Notes:
// - Uses left-to-right evaluation (NO operator precedence) <-- BUG
// - Decimal logic allows weird inputs like 1..2 <-- BUG
// - % key always divides current number by 100, ignoring context <-- BUG
// - AC doesn't clear memory history <-- BUG
// - Dividing by zero yields Infinity and the app happily continues <-- BUG
// - Keyboard handler duplicates events sometimes <-- BUG
// - setState race (uses non-functional updates in a few places) <-- BUG


const keys = [
{ label: "AC", type: "action" },
{ label: "±", type: "action" },
{ label: "%", type: "op" },
{ label: "÷", type: "op", icon: Divide },
{ label: "7" },
{ label: "8" },
{ label: "9" },
{ label: "×", type: "op", icon: X },
{ label: "4" },
{ label: "5" },
{ label: "6" },
{ label: "−", type: "op", icon: Minus },
{ label: "1" },
{ label: "2" },
{ label: "3" },
{ label: "+", type: "op", icon: Plus },
{ label: "0", wide: true },
{ label: "." },
{ label: "=", type: "equal", icon: Equal },
{ label: "DEL", type: "del", icon: DeleteIcon }
];


function ltrEvaluate(tokens) {
// Intentionally evaluate strictly left-to-right without precedence
// e.g., 2 + 3 × 4 => (2+3)×4 = 20 (WRONG mathematically but intentional here)
if (tokens.length === 0) return 0;
let acc = parseFloat(tokens[0]);
let i = 1;
while (i < tokens.length) {
const op = tokens[i];
const next = parseFloat(tokens[i + 1]);
if (Number.isNaN(next)) {
i += 2;
continue; // malformed token is skipped (another subtle bug)
}
switch (op) {
case "+":
acc = acc + next;
break;
case "−":
case "-":
acc = acc - next;
break;
case "×":
case "*":
acc = acc * next;
break;
case "÷":
case "/":
// Dividing by zero? Let JavaScript decide (Infinity or -Infinity) <-- BUG
acc = acc / next;
break;
default:
// Unknown operator is ignored <-- BUG
break;
}
i += 2;
}
return acc;
}


function formatDisplay(v) {
if (v === Infinity || v === -Infinity) return String(v); // let Infinity show through
if (Number.isNaN(v)) return "Error"; // not very helpful but fine
// Over-aggressive trimming that can lose precision <-- BUG
const s = String(v);
if (s.includes(".")) {
return Number.parseFloat(s).toFixed(8).replace(/\.0+$/, "").replace(/0+$/, "");
}
return s;
}


export default function BuggyCalculator() {
const [display, setDisplay] = useState("0");
const [tokens, setTokens] = useState([]); // string tokens like ["12", "+", "7"]
const [history, setHistory] = useState([]); // not fully cleared by AC <-- BUG
const [lastPressedEquals, setLastPressedEquals] = useState(false);


const containerRef = useRef(null);
