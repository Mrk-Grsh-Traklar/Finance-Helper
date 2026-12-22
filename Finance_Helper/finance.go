package main

import (
	"errors"
	"math"
	"sync"
	"time"
)

type Transaction struct {
	Type         string `json:"type"`
	Amount       int64  `json:"amount"`
	BalanceAfter int64  `json:"balanceAfter"`
	Date         string `json:"date"`
}

type FinanceService struct {
	mu           sync.Mutex
	balance      int64
	transactions []Transaction
}

// Получение текущего баланса
func (f *FinanceService) GetBalance() int64 {
	f.mu.Lock()
	defer f.mu.Unlock()

	return f.balance
}

// Добавление денег
func (f *FinanceService) AddMoney(amount int64) (int64, error) {
	f.mu.Lock()
	defer f.mu.Unlock()

	if amount <= 0 {
		return f.balance, errors.New("сумма должна быть больше нуля")
	}

	if amount > math.MaxInt64-f.balance {
		return f.balance, errors.New("слишком большая сумма")
	}

	f.balance += amount

	f.addTransaction("Пополнение", amount)

	return f.balance, nil
}

// Снятие денег
func (f *FinanceService) WithdrawMoney(amount int64) (int64, error) {
	f.mu.Lock()
	defer f.mu.Unlock()

	if amount <= 0 {
		return f.balance, errors.New("сумма должна быть больше нуля")
	}

	if amount > f.balance {
		return f.balance, errors.New("недостаточно средств")
	}

	f.balance -= amount

	f.addTransaction("Снятие", amount)

	return f.balance, nil
}

// Добавление операции в историю
func (f *FinanceService) addTransaction(operationType string, amount int64) {
	transaction := Transaction{
		Type:         operationType,
		Amount:       amount,
		BalanceAfter: f.balance,
		Date:         time.Now().Format("02.01.2006 15:04"),
	}

	f.transactions = append(f.transactions, transaction)
}

// Получение истории операций
func (f *FinanceService) GetTransactions() []Transaction {
	f.mu.Lock()
	defer f.mu.Unlock()

	transactions := make([]Transaction, len(f.transactions))
	copy(transactions, f.transactions)

	// Сначала показываем самые новые операции
	for i, j := 0, len(transactions)-1; i < j; i, j = i+1, j-1 {
		transactions[i], transactions[j] = transactions[j], transactions[i]
	}

	return transactions
}
