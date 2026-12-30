// To add a report: upload the PDF to resources/data and add an entry here.
// `id` is the link to the report (…/technical-documentation/#dda).
// `code` and `demo` are optional.
export const REPORTS = [
    {
        id: "dda",
        file: "resources/data/P3__DDA.pdf",
        title: "Digital Differential Analyzer",
        description: "Line rasterization with the DDA algorithm: theory, formulation and a Python implementation.",
        date: "June 2026",
        code: "https://github.com/Bryannsss140101/algorithm-dda",
        demo: "https://bryannsss140101.github.io/algorithm-dda/"
    },
    {
        id: "tic-tac-toe",
        file: "resources/data/P2__TicTacToe.pdf",
        title: "Tic Tac Toe",
        description: "A game AI in C++ that picks its moves with the Minimax algorithm.",
        date: "January 2026",
        code: "https://github.com/Bryannsss140101/tic-tac-toe-minimax",
        demo: "https://bryannsss140101.github.io/tic-tac-toe-minimax/"
    },
    {
        id: "circle",
        file: "resources/data/P1__Circle_Demostration.pdf",
        title: "Area of a Circle",
        description: "Formal derivation of the area formula with integral calculus.",
        date: "January 2026"
    }
];
