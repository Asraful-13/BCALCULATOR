package com.example.calculator.ui

data class CalculatorUiState(
    val expression: String = "",
    val result: String = "0",
    val isError: Boolean = false,
    val justEvaluated: Boolean = false
)
