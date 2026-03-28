# GraphQL API Test Queries

This document contains a complete set of GraphQL operations tailored EXACTLY to the Personal Finance Management API schema we developed.

**Requirement:** Ensure you extract the `accessToken` from the Login mutation and place it in the GraphQL Playground HTTP Headers like so:
```json
{
  "Authorization": "Bearer YOUR_ACCESS_TOKEN"
}
```

---

## 🔐 Auth & User

### Register User
```graphql
mutation {
  register(input: {
    email: "test@finance.com"
    password: "securepassword123"
    name: "Finance User"
  }) {
    id
    email
    name
  }
}
```

### Login
```graphql
mutation {
  login(input: {
    email: "test@finance.com"
    password: "securepassword123"
  }) {
    accessToken
    user {
      id
      email
    }
  }
}
```

### Get Current User Profile
```graphql
query {
  me {
    id
    email
    name
  }
}
```

### Update Profile
```graphql
mutation {
  updateProfile(input: {
    name: "Finance Pro User"
    email: "test_new@finance.com"
  }) {
    id
    name
    email
  }
}
```

---

## 💰 Account

### Create Cash/Bank Account
```graphql
mutation {
  createAccount(input: {
    name: "Main Wallet"
    type: CASH
    balance: 5000
  }) {
    id
    name
    type
    balance
  }
}
```

### Get All Accounts
```graphql
query {
  accounts {
    id
    name
    type
    balance
    creditLimit
    dueDate
    billingDate
  }
}
```

### Update Account
```graphql
mutation {
  updateAccount(id: "ACCOUNT_ID", input: {
    name: "Main Wallet - Primary"
  }) {
    id
    name
    balance
  }
}
```

### Remove Account
```graphql
mutation {
  removeAccount(id: "ACCOUNT_ID") {
    id
  }
}
```

---

## 💳 Credit Card

*Note: In our architecture, Credit Cards natively utilize the `Account` endpoint strictly categorized by `CREDIT_CARD` type to prevent database fragmentation.*

### Create Credit Card
```graphql
mutation {
  createAccount(input: {
    name: "Amex Platinum"
    type: CREDIT_CARD
    balance: 0
    creditLimit: 15000
    billingDate: 25
    dueDate: 15
  }) {
    id
    name
    balance
    creditLimit
  }
}
```

### Get Credit Card Statement
```graphql
query {
  creditCardStatement(accountId: "CREDIT_CARD_ACCOUNT_ID", month: 3, year: 2026) {
    outstandingBalance
    totalSpent
    totalPaid
    minimumPayment
    statementDate
    dueDate
  }
}
```

### Pay Credit Card Bill Atomically
```graphql
mutation {
  payCreditCard(input: {
    creditCardId: "CREDIT_CARD_ACCOUNT_ID"
    fromAccountId: "BANK_ACCOUNT_ID"
    amount: 1500
  }) {
    id
    amount
    type
    date
  }
}
```

---

## 🏷 Category

### Create Category
```graphql
mutation {
  createCategory(input: {
    name: "Groceries"
    type: EXPENSE
    icon: "shopping_cart"
  }) {
    id
    name
    type
    icon
  }
}
```

### Get Categories
```graphql
query {
  categories {
    id
    name
    type
    icon
  }
}
```

### Update Category
```graphql
mutation {
  updateCategory(id: "CATEGORY_ID", input: {
    name: "Food & Groceries"
    icon: "fastfood"
  }) {
    id
    name
    icon
  }
}
```

### Remove Category
```graphql
mutation {
  removeCategory(id: "CATEGORY_ID") {
    id
  }
}
```

---

## 💸 Transaction

### Create Expense Transaction
```graphql
mutation {
  createTransaction(input: {
    amount: 125.50
    type: EXPENSE
    accountId: "ACCOUNT_ID"
    categoryId: "CATEGORY_ID"
    note: "Whole Foods Shopping"
    date: "2026-03-25T00:00:00.000Z"
  }) {
    id
    amount
    type
    note
    date
  }
}
```

### Create Transfer Transaction (Bank -> Cash)
```graphql
mutation {
  createTransaction(input: {
    amount: 300
    type: TRANSFER
    accountId: "BANK_ACCOUNT_ID"       # Source
    toAccountId: "CASH_ACCOUNT_ID"     # Destination
    note: "ATM Withdrawal"
    date: "2026-03-25T00:00:00.000Z"
  }) {
    id
    amount
    type
  }
}
```

### Get Transactions (Filtering & Pagination)
```graphql
query {
  transactions(
    pagination: { skip: 0, take: 50 }, 
    filter: { type: EXPENSE }
  ) {
    id
    amount
    type
    date
    account {
      name
    }
    category {
      name
    }
  }
}
```

### Update Transaction
```graphql
mutation {
  updateTransaction(id: "TX_ID", input: {
    amount: 150.00  # Will automatically adjust account balances!
    note: "Updated Shopping Note"
  }) {
    id
    amount
    note
  }
}
```

### Remove Transaction
```graphql
mutation {
  removeTransaction(id: "TX_ID") {
    id
  }
}
```

---

## 📉 Debt

### Log a Lend/Borrow Event
```graphql
mutation {
  createDebt(input: {
    personName: "Alice Smith"
    amount: 800
    type: LEND 
    accountId: "BANK_ACCOUNT_ID"
    note: "Rent coverage"
  }) {
    id
    personName
    amount
    status
    type
    paidAmount
  }
}
```

### Repay a Logged Debt
```graphql
mutation {
  repayDebt(input: {
    debtId: "DEBT_ID"
    accountId: "BANK_ACCOUNT_ID"
    amount: 200
  }) {
    id
    status
    paidAmount
  }
}
```

### View All Outstanding/Resolved Debts
```graphql
query {
  debts {
    id
    personName
    type
    status
    amount
    paidAmount
    expectedDate
  }
}
```

### Update Debt
```graphql
mutation {
  updateDebt(id: "DEBT_ID", input: {
    personName: "Alice Smith Jones"
    note: "Rent coverage - March 2026"
  }) {
    id
    personName
    note
  }
}
```

### Remove Debt
```graphql
mutation {
  removeDebt(id: "DEBT_ID") {
    id
  }
}
```
