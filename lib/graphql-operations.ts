import { gql } from "@apollo/client";

/* ── Auth ─────────────────────────────────────────────────────── */

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      user {
        id
        email
        name
      }
    }
  }
`;

export const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      name
    }
  }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      name
      email
    }
  }
`;

/* ── Accounts ─────────────────────────────────────────────────── */

export const GET_ACCOUNTS = gql`
  query GetAccounts {
    accounts {
      id
      name
      type
      balance
      creditLimit
      billingDate
      dueDate
    }
  }
`;

export const CREATE_ACCOUNT = gql`
  mutation CreateAccount($input: CreateAccountInput!) {
    createAccount(input: $input) {
      id
      name
      type
      balance
    }
  }
`;

export const UPDATE_ACCOUNT = gql`
  mutation UpdateAccount($id: ID!, $input: UpdateAccountInput!) {
    updateAccount(id: $id, input: $input) {
      id
      name
      balance
    }
  }
`;

export const REMOVE_ACCOUNT = gql`
  mutation RemoveAccount($id: String!) {
    removeAccount(id: $id) {
      id
    }
  }
`;

/* ── Categories ───────────────────────────────────────────────── */

export const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
      type
      icon
    }
  }
`;

export const CREATE_CATEGORY = gql`
  mutation CreateCategory($input: CreateCategoryInput!) {
    createCategory(input: $input) {
      id
      name
      type
      icon
    }
  }
`;

export const UPDATE_CATEGORY = gql`
  mutation UpdateCategory($id: String!, $input: UpdateCategoryInput!) {
    updateCategory(id: $id, input: $input) {
      id
      name
      icon
    }
  }
`;

export const REMOVE_CATEGORY = gql`
  mutation RemoveCategory($id: String!) {
    removeCategory(id: $id) {
      id
    }
  }
`;

/* ── Transactions ─────────────────────────────────────────────── */

export const GET_TRANSACTIONS = gql`
  query GetTransactions($skip: Int, $take: Int) {
    transactions(pagination: { skip: $skip, take: $take }) {
      id
      amount
      type
      date
      note
      account {
        id
        name
      }
      category {
        id
        name
        icon
      }
    }
  }
`;

export const CREATE_TRANSACTION = gql`
  mutation CreateTransaction($input: CreateTransactionInput!) {
    createTransaction(input: $input) {
      id
      amount
      type
      note
      date
    }
  }
`;

export const UPDATE_TRANSACTION = gql`
  mutation UpdateTransaction($id: String!, $input: UpdateTransactionInput!) {
    updateTransaction(id: $id, input: $input) {
      id
      amount
      note
      date
    }
  }
`;

export const REMOVE_TRANSACTION = gql`
  mutation RemoveTransaction($id: String!) {
    removeTransaction(id: $id) {
      id
    }
  }
`;

/* ── Credit Card ──────────────────────────────────────────────── */

export const GET_CREDIT_CARD_STATEMENT = gql`
  query GetCreditCardStatement(
    $accountId: String!
    $month: Int!
    $year: Int!
  ) {
    creditCardStatement(accountId: $accountId, month: $month, year: $year) {
      outstandingBalance
      totalSpent
      totalPaid
      minimumPayment
      statementDate
      dueDate
    }
  }
`;

export const PAY_CREDIT_CARD = gql`
  mutation PayCreditCard($input: PayCreditCardInput!) {
    payCreditCard(input: $input) {
      id
      amount
    }
  }
`;

/* ── Debts ─────────────────────────────────────────────────────── */

export const CREATE_DEBT = gql`
  mutation CreateDebt($input: CreateDebtInput!) {
    createDebt(input: $input) {
      id
      amount
      status
      type
      personName
      paidAmount
    }
  }
`;

export const GET_DEBTS = gql`
  query Debts {
    debts {
      id
      personName
      amount
      type
      status
      note
      expectedDate
      userId
      createdAt
      paidAmount
      transactions {
        id
        amount
        type
        note
        date
        accountId
        toAccountId
        categoryId
        userId
        createdAt
        account {
          id
          name
          type
          balance
          creditLimit
          billingDate
          dueDate
          userId
          createdAt
        }
        toAccount {
          id
          name
          type
          balance
          creditLimit
          billingDate
          dueDate
          userId
          createdAt
        }
        category {
          id
          name
          type
          icon
          userId
        }
        user {
          id
          name
          email
          createdAt
        }
      }
      user {
        id
        name
        email
        createdAt
      }
    }
  }
`;

export const REPAY_DEBT = gql`
  mutation RepayDebt($input: RepayDebtInput!) {
    repayDebt(input: $input) {
      id
      status
      paidAmount
    }
  }
`;

export const UPDATE_DEBT = gql`
  mutation UpdateDebt($id: String!, $input: UpdateDebtInput!) {
    updateDebt(id: $id, input: $input) {
      id
      personName
      note
    }
  }
`;

export const REMOVE_DEBT = gql`
  mutation RemoveDebt($id: String!) {
    removeDebt(id: $id) {
      id
    }
  }
`;
