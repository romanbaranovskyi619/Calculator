const display = document.getElementById("display");
const buttons = document.querySelectorAll("button");
const state = {
    current: "",
    previous: "",
    operator: null,
    shouldResetScreen: false
}
function setState(newState) {
    Object.assign(state, newState);
    render();
}
function appendNumber(num) {
    if (state.current === "Помилка") {
        clearDisplay();
    }
    if (state.shouldResetScreen) {
        setState({
            current: "",
            shouldResetScreen: false
        });
    }
    if (state.current === "0" && num === "0") return;
    if (state.current === "0" && num !== ".") {
        setState({
            current: num
        });
    } else {
        setState({
            current: state.current + num
        });
    }

}

function render() {
    if (state.current !== "") {
        display.value = state.current;
        return;
    }
    if (state.previous !== "" && state.operator !== null) {
        display.value = `${state.previous} ${state.operator}`;
        return;
    }
    display.value = "0";
}

function setOperator(op) {
    if (state.current === "" && state.previous !== "") {
        setState({
            operator: op
        });
        return;
    }
    if (state.current === "") return;
    if (state.previous !== "") {
        calculate();
    }
    setState({
        previous: state.current,
        current: "",
        operator: op
    });

}
function clearDisplay() {
    setState({
        current: "",
        previous: "",
        operator: null
    });

}
function toggLeSign() {
    if (state.current === "") return;
    setState({
        current: (Number(state.current) * -1).toString()
    });
}
function parsePercent(value, operator, previousValue) {
    if (!value.includes("%")) {
        return Number(value);
    }
    const percent = Number(value.replace("%", ""));
    if (operator === "+" || operator === "-") {
        return (previousValue * percent) / 100;
    }
    if (operator === "*" || operator === "/") {
        return percent / 100;
    }
    return percent;
}

function calculate() {
    if (state.previous === "" || state.current === "") {
        return;
    }
    const a = Number(state.previous);
    const b = parsePercent(
        state.current,
        state.operator,
        a
    );
    const computed = compute(a, b, state.operator);
    if (computed === "Помилка") {

        setState({
            current: "Помилка",
            operator: null,
            previous: "",
            shouldResetScreen: true
        });
        return;
    }
    const result = formatResult(computed);
    setState({
        current: result,
        previous: "",
        operator: null,
        shouldResetScreen: true
    });
}
function formatResult(num) {
    return parseFloat(num.toFixed(10)).toString();
}


function compute(a, b, operator) {
    switch (operator) {
        case "+":
            return a + b;

        case "-":
            return a - b;

        case "*":
            return a * b;

        case "/":
            return b === 0 ? "Помилка" : a / b;
        default:
            return b
    }
}
function addDecimal() {
    if (state.current.includes(".")) return;
    const newValue = state.current === "" ? "0." : state.current + ".";
    setState({
        current: newValue
    });
}
function deleteLast() {
    let value = state.current.slice(0, -1);
    if (!value || value === "." || value === "-") {
        value = "0";
    }
    setState({
        current: value
    });
}
function addPercentSymbol() {
    if (state.current.includes("%")) return;
    setState({
        current: state.current + "%"
    });
}
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const { number, operator: op } = button.dataset;

        if (number !== undefined) appendNumber(number);

        if (op !== undefined) setOperator(op);

        if (button.hasAttribute("data-clear")) clearDisplay();

        if (button.hasAttribute("data-equals")) calculate();

        if (button.hasAttribute("data-dot")) addDecimal();

        if (button.hasAttribute("data-delete")) deleteLast();

        if (button.hasAttribute("data-plusminus")) toggLeSign();

        if (button.hasAttribute("data-percent")) addPercentSymbol();


    });

});
document.addEventListener("keydown", function (event) {
    if (!isNaN(event.key)) {
        appendNumber(event.key);
    }
    if (event.key === ".") {
        addDecimal();
    }
    if (event.key === "+" ||
        event.key === "-" ||
        event.key === "*" ||
        event.key === "/") {
        setOperator(event.key);
    }
    if (event.key === "Enter") {
        event.preventDefault();
        calculate();
    }
    if (event.key === "Backspace") {
        deleteLast();
    }
    if (event.key === "Escape") {
        clearDisplay();
    }
})