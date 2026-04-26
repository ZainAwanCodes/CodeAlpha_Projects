class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1 || (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Remove leading zero if typing a new number (unless it's a decimal)
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '' && operation === '-') {
            this.appendNumber('-');
            return;
        }
        if (this.currentOperand === '' && this.previousOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        // Map keyboard operators to our UI display operators
        let displayOp = operation;
        if (operation === '/') displayOp = '÷';
        if (operation === '*') displayOp = '×';
        if (operation === '-') displayOp = '−';
        
        this.operation = displayOp;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '−':
            case '-':
                computation = prev - current;
                break;
            case '×':
            case '*':
                computation = prev * current;
                break;
            case '÷':
            case '/':
                if (current === 0) {
                    alert("Cannot divide by zero!");
                    this.clear();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        // Handle floating point imprecision
        computation = Math.round(computation * 1000000000) / 1000000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    percent() {
        if (this.currentOperand === '') return;
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        this.currentOperand = (current / 100).toString();
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        // Handle negative numbers correctly and display
        if (this.currentOperand === '-') {
             this.currentOperandTextElement.innerText = '-';
        } else {
            this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
            if (this.currentOperand === '') {
                 this.currentOperandTextElement.innerText = '0';
            }
        }
        
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }

        // Update AC / C button text based on state
        const clearBtn = document.getElementById('clear-btn');
        if (this.currentOperand !== '0' || this.previousOperand !== '') {
            clearBtn.innerText = 'C';
        } else {
            clearBtn.innerText = 'AC';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const previousOperandTextElement = document.getElementById('previous-operand');
    const currentOperandTextElement = document.getElementById('current-operand');
    
    const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);
    
    // Add event listeners to buttons
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const action = button.getAttribute('data-action');
            const value = button.innerText;
            
            // Add pulse effect to display when button is clicked
            currentOperandTextElement.classList.remove('pulse');
            void currentOperandTextElement.offsetWidth; // trigger reflow
            
            switch (action) {
                case 'number':
                    calculator.appendNumber(value);
                    break;
                case 'operation':
                    calculator.chooseOperation(value);
                    break;
                case 'calculate':
                    calculator.compute();
                    currentOperandTextElement.classList.add('pulse');
                    break;
                case 'clear':
                    if (button.innerText === 'C' && calculator.currentOperand !== '0' && !calculator.shouldResetScreen) {
                        // Only clear current operand
                        calculator.currentOperand = '0';
                    } else {
                        calculator.clear();
                    }
                    break;
                case 'delete':
                    calculator.delete();
                    break;
                case 'percent':
                    calculator.percent();
                    break;
            }
            
            calculator.updateDisplay();
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        let key = e.key;
        
        // Prevent default browser behavior for Enter and / (search)
        if (key === 'Enter' || key === '/') {
            e.preventDefault();
        }
        
        // Numbers
        if (/[0-9.]/.test(key)) {
            calculator.appendNumber(key);
        }
        // Operators
        else if (key === '+' || key === '-' || key === '*' || key === '/') {
            calculator.chooseOperation(key);
        }
        // Calculate
        else if (key === 'Enter' || key === '=') {
            calculator.compute();
            currentOperandTextElement.classList.remove('pulse');
            void currentOperandTextElement.offsetWidth;
            currentOperandTextElement.classList.add('pulse');
        }
        // Clear
        else if (key === 'Escape') {
            calculator.clear();
        }
        // Delete
        else if (key === 'Backspace') {
            calculator.delete();
        }
        // Percent
        else if (key === '%') {
            calculator.percent();
        }
        
        calculator.updateDisplay();
        
        // Add active state to corresponding button for visual feedback
        simulateKeyPress(key);
    });
    
    function simulateKeyPress(key) {
        let btnText = key;
        if (key === '/') btnText = '÷';
        if (key === '*') btnText = '×';
        if (key === '-') btnText = '−';
        if (key === 'Enter' || key === '=') btnText = '=';
        if (key === 'Escape') btnText = document.getElementById('clear-btn').innerText; // AC or C
        if (key === 'Backspace') btnText = '⌫';
        
        buttons.forEach(btn => {
            if (btn.innerText === btnText) {
                btn.classList.add('active-simulated');
                // Simulate css :active state
                btn.style.transform = 'scale(0.92)';
                
                setTimeout(() => {
                    btn.classList.remove('active-simulated');
                    btn.style.transform = '';
                }, 100);
            }
        });
    }
});
