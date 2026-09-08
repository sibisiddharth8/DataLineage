import { driver } from '../config/neo4j';

const seedData = async () => {
    const session = driver.session();
    try {
        console.log('🌱 Starting database seed...');
        await session.run('MATCH (n) DETACH DELETE n');
        console.log('🧹 Cleared existing database');

        const createGraphQuery = `
// ==========================================
// 1. CREATE SYSTEMS
// ==========================================
CREATE (sysRetail:System {id: 'sys_retail', name: 'Retail Web App', type: 'Frontend', owner: 'Digital Channels'})
CREATE (sysMobile:System {id: 'sys_mobile', name: 'Mobile App', type: 'Frontend', owner: 'Digital Channels'})
CREATE (sysCore:System {id: 'sys_core', name: 'Core Banking', type: 'OLTP', owner: 'Core Engineering'})
CREATE (sysPay:System {id: 'sys_pay', name: 'Payment Gateway', type: 'Integration', owner: 'Payments'})
CREATE (sysCredit:System {id: 'sys_credit', name: 'Credit Engine', type: 'Rules Engine', owner: 'Risk'})
CREATE (sysKyc:System {id: 'sys_kyc', name: 'KYC/AML Service', type: 'Vendor API', owner: 'Compliance'})
CREATE (sysCrm:System {id: 'sys_crm', name: 'CRM System', type: 'Internal App', owner: 'Customer Support'})
CREATE (sysFraud:System {id: 'sys_fraud', name: 'Fraud AI', type: 'Machine Learning', owner: 'Data Science'})
CREATE (sysEdw:System {id: 'sys_edw', name: 'Enterprise Data Warehouse', type: 'OLAP', owner: 'Data Engineering'})
CREATE (sysReg:System {id: 'sys_reg', name: 'Reg Reporting', type: 'Analytics', owner: 'Compliance'})
CREATE (sysCard:System {id: 'sys_card', name: 'Card Management', type: 'Backend', owner: 'Cards Team'})
CREATE (sysNotif:System {id: 'sys_notif', name: 'Notification Service', type: 'Messaging', owner: 'Platform'})
CREATE (sysDoc:System {id: 'sys_doc', name: 'Document Management', type: 'Storage', owner: 'Platform'})

// ==========================================
// 2. CREATE TABLES
// ==========================================
// Retail / Mobile
CREATE (tUsers:Table {id: 'tbl_users', name: 'Users', schema: 'auth'})
CREATE (tDevices:Table {id: 'tbl_devices', name: 'Registered_Devices', schema: 'mobile'})

// Core Banking
CREATE (tCust:Table {id: 'tbl_customers', name: 'Customers', schema: 'core'})
CREATE (tAcct:Table {id: 'tbl_accounts', name: 'Accounts', schema: 'core'})
CREATE (tTxn:Table {id: 'tbl_transactions', name: 'Transactions', schema: 'core'})
CREATE (tBal:Table {id: 'tbl_balances', name: 'Daily_Balances', schema: 'core'})

// Payments
CREATE (tPayMandates:Table {id: 'tbl_pay_mandates', name: 'Direct_Debits', schema: 'payments'})
CREATE (tTransfers:Table {id: 'tbl_transfers', name: 'Wire_Transfers', schema: 'payments'})

// Credit
CREATE (tLoanApp:Table {id: 'tbl_loan_app', name: 'Loan_Applications', schema: 'credit'})
CREATE (tCreditScore:Table {id: 'tbl_credit_score', name: 'Credit_Scores', schema: 'credit'})

// KYC
CREATE (tIdDocs:Table {id: 'tbl_id_docs', name: 'Identity_Documents', schema: 'kyc'})
CREATE (tWatchlist:Table {id: 'tbl_watchlist', name: 'Watchlist_Hits', schema: 'kyc'})

// CRM
CREATE (tTickets:Table {id: 'tbl_tickets', name: 'Support_Tickets', schema: 'crm'})
CREATE (tInteractions:Table {id: 'tbl_interactions', name: 'Customer_Interactions', schema: 'crm'})

// Fraud
CREATE (tRiskEvents:Table {id: 'tbl_risk_events', name: 'Risk_Events', schema: 'fraud'})
CREATE (tFraudScores:Table {id: 'tbl_fraud_scores', name: 'Fraud_Scores', schema: 'fraud'})

// EDW
CREATE (tFactTxn:Table {id: 'tbl_fact_txn', name: 'Fact_Transactions', schema: 'dwh'})
CREATE (tDimCust:Table {id: 'tbl_dim_cust', name: 'Dim_Customers', schema: 'dwh'})

// Regulatory
CREATE (tSar:Table {id: 'tbl_sar', name: 'Suspicious_Activity_Reports', schema: 'reg'})
CREATE (tCapAdq:Table {id: 'tbl_cap_adq', name: 'Capital_Adequacy', schema: 'reg'})

// Cards
CREATE (tCards:Table {id: 'tbl_cards', name: 'Cards_Master', schema: 'cards'})
CREATE (tCardTxn:Table {id: 'tbl_card_txn', name: 'Card_Authorizations', schema: 'cards'})

// Notifications / Docs
CREATE (tNotifs:Table {id: 'tbl_notifs', name: 'Notifications_Log', schema: 'comm'})
CREATE (tContracts:Table {id: 'tbl_contracts', name: 'Signed_Contracts', schema: 'docs'})

CREATE (sysRetail)-[:HAS_TABLE]->(tUsers)
CREATE (sysMobile)-[:HAS_TABLE]->(tDevices)
CREATE (sysCore)-[:HAS_TABLE]->(tCust)
CREATE (sysCore)-[:HAS_TABLE]->(tAcct)
CREATE (sysCore)-[:HAS_TABLE]->(tTxn)
CREATE (sysCore)-[:HAS_TABLE]->(tBal)
CREATE (sysPay)-[:HAS_TABLE]->(tPayMandates)
CREATE (sysPay)-[:HAS_TABLE]->(tTransfers)
CREATE (sysCredit)-[:HAS_TABLE]->(tLoanApp)
CREATE (sysCredit)-[:HAS_TABLE]->(tCreditScore)
CREATE (sysKyc)-[:HAS_TABLE]->(tIdDocs)
CREATE (sysKyc)-[:HAS_TABLE]->(tWatchlist)
CREATE (sysCrm)-[:HAS_TABLE]->(tTickets)
CREATE (sysCrm)-[:HAS_TABLE]->(tInteractions)
CREATE (sysFraud)-[:HAS_TABLE]->(tRiskEvents)
CREATE (sysFraud)-[:HAS_TABLE]->(tFraudScores)
CREATE (sysEdw)-[:HAS_TABLE]->(tFactTxn)
CREATE (sysEdw)-[:HAS_TABLE]->(tDimCust)
CREATE (sysReg)-[:HAS_TABLE]->(tSar)
CREATE (sysReg)-[:HAS_TABLE]->(tCapAdq)
CREATE (sysCard)-[:HAS_TABLE]->(tCards)
CREATE (sysCard)-[:HAS_TABLE]->(tCardTxn)
CREATE (sysNotif)-[:HAS_TABLE]->(tNotifs)
CREATE (sysDoc)-[:HAS_TABLE]->(tContracts)

// ==========================================
// 3. CREATE COLUMNS
// ==========================================
// tUsers
CREATE (cUserId:Column {id: 'c_user_id', name: 'user_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique global identifier for retail and mobile application users. Sourced from the IAM platform and serves as the primary foreign key across all downstream digital channel databases.'})
CREATE (cUserEmail:Column {id: 'c_user_email', name: 'email_address', dataType: 'VARCHAR', description: 'Primary contact email address used for login authentication, MFA verification, and transactional notifications. Masked in non-production environments to comply with PII regulations.'})
CREATE (cUserPass:Column {id: 'c_user_pass', name: 'password_hash', dataType: 'VARCHAR', description: 'Bcrypt hashed password for secure user authentication. Raw passwords are computationally hashed by the frontend before reaching the gateway to ensure zero-knowledge storage.'})
CREATE (cUserLastLogin:Column {id: 'c_user_last_login', name: 'last_login_at', dataType: 'TIMESTAMP', description: 'Timestamp of the most recent successful login attempt. Used heavily by the Fraud AI system to detect anomalous login frequency and account takeover (ATO) patterns.'})
CREATE (tUsers)-[:HAS_COLUMN]->(cUserId), (tUsers)-[:HAS_COLUMN]->(cUserEmail), (tUsers)-[:HAS_COLUMN]->(cUserPass), (tUsers)-[:HAS_COLUMN]->(cUserLastLogin)

// tDevices
CREATE (cDevId:Column {id: 'c_dev_id', name: 'device_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier assigned to a registered mobile or web device. This ID is generated during the first login and bound to the cryptographic secure enclave on mobile devices.'})
CREATE (cDevUserId:Column {id: 'c_dev_user_id', name: 'user_id', dataType: 'UUID', description: 'Foreign key mapping the registered device to its authorized user. A single user can have multiple active devices, but a device is strictly tied to one user profile.'})
CREATE (cDevOs:Column {id: 'c_dev_os', name: 'os_version', dataType: 'VARCHAR', description: 'Operating system version of the registered device (e.g., iOS 16.4, Android 13). Captured for security auditing and ensuring compatibility with the latest mobile app builds.'})
CREATE (cDevFp:Column {id: 'c_dev_fp', name: 'device_fingerprint', dataType: 'VARCHAR', description: 'Cryptographic device fingerprint combining hardware metrics and behavioral biometrics. This is a critical feature vector used by the fraud detection pipeline to block spoofed devices.'})
CREATE (tDevices)-[:HAS_COLUMN]->(cDevId), (tDevices)-[:HAS_COLUMN]->(cDevUserId), (tDevices)-[:HAS_COLUMN]->(cDevOs), (tDevices)-[:HAS_COLUMN]->(cDevFp)

// tCust
CREATE (cCustId:Column {id: 'c_cust_id', name: 'customer_id', dataType: 'UUID', isPrimaryKey: true, description: 'Master customer identifier generated within the core banking system. This is the single source of truth ID that links all accounts, loans, and interactions across the enterprise.'})
CREATE (cCustTaxId:Column {id: 'c_cust_tax_id', name: 'tax_identifier', dataType: 'VARCHAR', description: 'Government-issued tax identification number (e.g., SSN, TIN, EIN). Highly sensitive PII used exclusively for regulatory reporting, KYC compliance, and IRS 1099 generation.'})
CREATE (cCustName:Column {id: 'c_cust_name', name: 'full_name', dataType: 'VARCHAR', description: 'Full legal name of the customer as verified during the KYC onboarding process. Must match exactly with the submitted identity documents to pass compliance checks.'})
CREATE (cCustDob:Column {id: 'c_cust_dob', name: 'date_of_birth', dataType: 'DATE', description: 'Customer date of birth, used for age verification, identity resolution, and demographic risk profiling by both the credit and fraud departments.'})
CREATE (cCustTier:Column {id: 'c_cust_tier', name: 'customer_tier', dataType: 'VARCHAR', description: 'Loyalty and service tier classification (e.g., Standard, Premium, Wealth Management). Determines fee waivers, interest rate bumps, and priority routing in customer support.'})
CREATE (cCustRisk:Column {id: 'c_cust_risk', name: 'aml_risk_rating', dataType: 'VARCHAR', description: 'Anti-Money Laundering (AML) risk rating assigned dynamically by the compliance engine. High-risk customers are subject to enhanced due diligence (EDD) and lower transaction limits.'})
CREATE (tCust)-[:HAS_COLUMN]->(cCustId), (tCust)-[:HAS_COLUMN]->(cCustTaxId), (tCust)-[:HAS_COLUMN]->(cCustName), (tCust)-[:HAS_COLUMN]->(cCustDob), (tCust)-[:HAS_COLUMN]->(cCustTier), (tCust)-[:HAS_COLUMN]->(cCustRisk)

// tAcct
CREATE (cAcctId:Column {id: 'c_acct_id', name: 'account_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique ledger identifier for a banking product (checking, savings, etc.). This ID represents the financial container where all debits, credits, and interest accruals are posted.'})
CREATE (cAcctCustId:Column {id: 'c_acct_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Foreign key linking the financial account to its primary owner. Joint accounts are resolved through a separate associative table in the core database.'})
CREATE (cAcctType:Column {id: 'c_acct_type', name: 'account_type', dataType: 'VARCHAR', description: 'Classification of the account product type (e.g., Checking, CD, Loan). This drives the core banking rules engine for interest calculation and fee assessment.'})
CREATE (cAcctStatus:Column {id: 'c_acct_status', name: 'status', dataType: 'VARCHAR', description: 'Current lifecycle status of the account (e.g., Active, Suspended, Closed, Dormant). Accounts in a Suspended state automatically reject all debit authorizations.'})
CREATE (cAcctCcy:Column {id: 'c_acct_ccy', name: 'currency', dataType: 'VARCHAR', description: 'Base currency code for the account balances (e.g., USD, EUR, GBP). All transactions posted in foreign currencies are automatically converted to this base currency.'})
CREATE (tAcct)-[:HAS_COLUMN]->(cAcctId), (tAcct)-[:HAS_COLUMN]->(cAcctCustId), (tAcct)-[:HAS_COLUMN]->(cAcctType), (tAcct)-[:HAS_COLUMN]->(cAcctStatus), (tAcct)-[:HAS_COLUMN]->(cAcctCcy)

// tTxn
CREATE (cTxnId:Column {id: 'c_txn_id', name: 'transaction_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a financial transaction within the core ledger. Guaranteed to be globally unique and immutable once the transaction is successfully settled.'})
CREATE (cTxnAcctId:Column {id: 'c_txn_acct_id', name: 'account_id', dataType: 'UUID', description: 'Account identifier against which the transaction was posted. Represents the ledger that was debited or credited during the financial movement.'})
CREATE (cTxnAmt:Column {id: 'c_txn_amt', name: 'amount', dataType: 'DECIMAL', description: 'Monetary amount of the transaction in the account base currency. Negative values indicate debits (withdrawals), while positive values indicate credits (deposits).'})
CREATE (cTxnType:Column {id: 'c_txn_type', name: 'transaction_type', dataType: 'VARCHAR', description: 'Categorization of the transaction (e.g., ACH, Wire, POS Debit, ATM). This classification determines the settlement SLA and the fee structure applied by the billing engine.'})
CREATE (cTxnTs:Column {id: 'c_txn_ts', name: 'posted_timestamp', dataType: 'TIMESTAMP', description: 'Exact chronological timestamp when the transaction was posted to the ledger. This timestamp dictates the daily cutoff for interest calculations and statement generation.'})
CREATE (tTxn)-[:HAS_COLUMN]->(cTxnId), (tTxn)-[:HAS_COLUMN]->(cTxnAcctId), (tTxn)-[:HAS_COLUMN]->(cTxnAmt), (tTxn)-[:HAS_COLUMN]->(cTxnType), (tTxn)-[:HAS_COLUMN]->(cTxnTs)

// tBal
CREATE (cBalAcctId:Column {id: 'c_bal_acct_id', name: 'account_id', dataType: 'UUID', description: 'Account identifier for the balance snapshot. Links the daily financial position back to the core ledger account.'})
CREATE (cBalDate:Column {id: 'c_bal_date', name: 'balance_date', dataType: 'DATE', description: 'Business date for which the end-of-day (EOD) balance was calculated. The snapshot is taken precisely at the 11:59 PM system cutoff time.'})
CREATE (cBalAmt:Column {id: 'c_bal_amt', name: 'eod_balance', dataType: 'DECIMAL', description: 'End-of-day closing balance amount for the account. This value is frozen and used for overnight interest accrual and regulatory capital adequacy reporting.'})
CREATE (tBal)-[:HAS_COLUMN]->(cBalAcctId), (tBal)-[:HAS_COLUMN]->(cBalDate), (tBal)-[:HAS_COLUMN]->(cBalAmt)

// tPayMandates
CREATE (cManId:Column {id: 'c_man_id', name: 'mandate_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a direct debit or payment mandate. Represents the legal authorization granted by the customer to a third-party biller.'})
CREATE (cManAcctId:Column {id: 'c_man_acct_id', name: 'account_id', dataType: 'UUID', description: 'Source account from which the mandate draws funds. The payment gateway validates this account for sufficient funds before executing the direct debit.'})
CREATE (cManBiller:Column {id: 'c_man_biller', name: 'biller_id', dataType: 'VARCHAR', description: 'Identifier of the approved biller or merchant for the mandate. Validated against a central registry of authorized corporate entities.'})
CREATE (cManLimit:Column {id: 'c_man_limit', name: 'max_amount', dataType: 'DECIMAL', description: 'Maximum allowable amount per transaction under this mandate. Any direct debit attempt exceeding this limit is automatically intercepted and rejected.'})
CREATE (tPayMandates)-[:HAS_COLUMN]->(cManId), (tPayMandates)-[:HAS_COLUMN]->(cManAcctId), (tPayMandates)-[:HAS_COLUMN]->(cManBiller), (tPayMandates)-[:HAS_COLUMN]->(cManLimit)

// tTransfers
CREATE (cTrfId:Column {id: 'c_trf_id', name: 'transfer_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for an outgoing wire transfer request. Tracks the transfer lifecycle from initiation through compliance screening to final settlement.'})
CREATE (cTrfSrc:Column {id: 'c_trf_src', name: 'source_account', dataType: 'VARCHAR', description: 'Source account initiating the wire transfer. Funds are immediately reserved (memo-posted) from this account upon transfer initiation.'})
CREATE (cTrfDest:Column {id: 'c_trf_dest', name: 'destination_account', dataType: 'VARCHAR', description: 'Destination account or IBAN receiving the funds. Used by the payment hub to route the message through the appropriate clearing network (e.g., FEDWIRE, CHAPS).'})
CREATE (cTrfAmt:Column {id: 'c_trf_amt', name: 'amount', dataType: 'DECIMAL', description: 'Principal amount of the wire transfer. Large amounts automatically trigger AML velocity checks and require secondary manual approval from operations.'})
CREATE (cTrfSwift:Column {id: 'c_trf_swift', name: 'swift_code', dataType: 'VARCHAR', description: 'SWIFT/BIC code of the destination financial institution. Essential for cross-border payments to ensure accurate international routing.'})
CREATE (tTransfers)-[:HAS_COLUMN]->(cTrfId), (tTransfers)-[:HAS_COLUMN]->(cTrfSrc), (tTransfers)-[:HAS_COLUMN]->(cTrfDest), (tTransfers)-[:HAS_COLUMN]->(cTrfAmt), (tTransfers)-[:HAS_COLUMN]->(cTrfSwift)

// tLoanApp
CREATE (cAppId:Column {id: 'c_app_id', name: 'application_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a credit or loan application. Tracks the customer journey from the initial web form submission to the final underwriting decision.'})
CREATE (cAppCustId:Column {id: 'c_app_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer identifier applying for the credit product. Used to pull historical behavior and consolidate credit exposure across the enterprise.'})
CREATE (cAppReqAmt:Column {id: 'c_app_req_amt', name: 'requested_amount', dataType: 'DECIMAL', description: 'Principal amount requested by the applicant. This value heavily influences the Debt-to-Income (DTI) ratio calculated by the underwriting engine.'})
CREATE (cAppIncome:Column {id: 'c_app_income', name: 'stated_income', dataType: 'DECIMAL', description: 'Self-reported annual income of the applicant. This value must often be substantiated by external payroll APIs or uploaded tax documents.'})
CREATE (cAppStatus:Column {id: 'c_app_status', name: 'decision_status', dataType: 'VARCHAR', description: 'Current status of the credit decision (Pending, Approved, Declined). Triggers automated downstream workflows such as account creation or adverse action notices.'})
CREATE (tLoanApp)-[:HAS_COLUMN]->(cAppId), (tLoanApp)-[:HAS_COLUMN]->(cAppCustId), (tLoanApp)-[:HAS_COLUMN]->(cAppReqAmt), (tLoanApp)-[:HAS_COLUMN]->(cAppIncome), (tLoanApp)-[:HAS_COLUMN]->(cAppStatus)

// tCreditScore
CREATE (cScoreCustId:Column {id: 'c_score_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer identifier associated with the credit score snapshot. Links external bureau data to the internal customer profile.'})
CREATE (cScoreFico:Column {id: 'c_score_fico', name: 'fico_score', dataType: 'INTEGER', description: 'External FICO score obtained from a major credit bureau (e.g., Experian, Equifax). Pulled via API during the initial stages of loan underwriting.'})
CREATE (cScoreInt:Column {id: 'c_score_int', name: 'internal_score', dataType: 'DECIMAL', description: 'Proprietary internal credit score calculated by the bank. This score blends the external FICO score with historical transactional behavior and loyalty metrics.'})
CREATE (cScoreDate:Column {id: 'c_score_date', name: 'score_date', dataType: 'DATE', description: 'Date when the credit scores were calculated or retrieved. Used to ensure underwriting decisions are made using fresh data (typically < 30 days old).'})
CREATE (tCreditScore)-[:HAS_COLUMN]->(cScoreCustId), (tCreditScore)-[:HAS_COLUMN]->(cScoreFico), (tCreditScore)-[:HAS_COLUMN]->(cScoreInt), (tCreditScore)-[:HAS_COLUMN]->(cScoreDate)

// tIdDocs
CREATE (cDocId:Column {id: 'c_doc_id', name: 'document_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for an uploaded identity document (e.g., Passport, Driver License). Represents a physical file stored securely in the document management system.'})
CREATE (cDocCustId:Column {id: 'c_doc_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer to whom the identity document belongs. Crucial for maintaining the KYC dossier required by international banking regulations.'})
CREATE (cDocType:Column {id: 'c_doc_type', name: 'doc_type', dataType: 'VARCHAR', description: 'Classification of the document type (e.g., Passport, Utility Bill). Different combinations of document types are required depending on the customer risk tier.'})
CREATE (cDocExp:Column {id: 'c_doc_exp', name: 'expiry_date', dataType: 'DATE', description: 'Expiration date of the identity document. The KYC system uses this date to trigger automated renewal workflows before the document becomes invalid.'})
CREATE (cDocVerif:Column {id: 'c_doc_verif', name: 'verification_status', dataType: 'VARCHAR', description: 'Verification status assigned by the KYC system. Documents must reach a "Verified" status (via OCR or human review) before an account can be fully activated.'})
CREATE (tIdDocs)-[:HAS_COLUMN]->(cDocId), (tIdDocs)-[:HAS_COLUMN]->(cDocCustId), (tIdDocs)-[:HAS_COLUMN]->(cDocType), (tIdDocs)-[:HAS_COLUMN]->(cDocExp), (tIdDocs)-[:HAS_COLUMN]->(cDocVerif)

// tWatchlist
CREATE (cWlId:Column {id: 'c_wl_id', name: 'hit_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a sanctions or PEP (Politically Exposed Person) watchlist match. Generated when a customer profile resembles an entity on a restricted list.'})
CREATE (cWlCustId:Column {id: 'c_wl_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer identifier flagged by the watchlist scan. This halts all outbound transactions for the customer until a compliance officer clears the alert.'})
CREATE (cWlList:Column {id: 'c_wl_list', name: 'watchlist_name', dataType: 'VARCHAR', description: 'Name of the specific watchlist (e.g., OFAC SDN, Interpol Wanted). Dictates the severity and legal protocol required to handle the match.'})
CREATE (cWlMatch:Column {id: 'c_wl_match', name: 'match_score', dataType: 'DECIMAL', description: 'Confidence or probability score of the identity match. Scores above a certain threshold (e.g., 90%) are automatically escalated to the Tier 2 compliance team.'})
CREATE (tWatchlist)-[:HAS_COLUMN]->(cWlId), (tWatchlist)-[:HAS_COLUMN]->(cWlCustId), (tWatchlist)-[:HAS_COLUMN]->(cWlList), (tWatchlist)-[:HAS_COLUMN]->(cWlMatch)

// tTickets
CREATE (cTktId:Column {id: 'c_tkt_id', name: 'ticket_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a customer support ticket. Tracks the issue from creation through triage, investigation, and final resolution in the CRM.'})
CREATE (cTktCustId:Column {id: 'c_tkt_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer who raised the support ticket. Provides the support agent with immediate access to the customer 360 view and recent transactions.'})
CREATE (cTktCat:Column {id: 'c_tkt_cat', name: 'category', dataType: 'VARCHAR', description: 'Categorization of the support issue (e.g., Fraud, Dispute, General Inquiry). Used to route the ticket to the appropriately skilled agent queue.'})
CREATE (cTktStatus:Column {id: 'c_tkt_status', name: 'status', dataType: 'VARCHAR', description: 'Current lifecycle state of the ticket (e.g., Open, In Progress, Resolved). Monitored closely to ensure adherence to customer service SLAs.'})
CREATE (tTickets)-[:HAS_COLUMN]->(cTktId), (tTickets)-[:HAS_COLUMN]->(cTktCustId), (tTickets)-[:HAS_COLUMN]->(cTktCat), (tTickets)-[:HAS_COLUMN]->(cTktStatus)

// tInteractions
CREATE (cIntId:Column {id: 'c_int_id', name: 'interaction_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a customer interaction event. Logs a discrete touchpoint between the customer and the bank across any channel.'})
CREATE (cIntCustId:Column {id: 'c_int_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer involved in the interaction. Used by marketing and retention models to measure engagement and predict churn.'})
CREATE (cIntChan:Column {id: 'c_int_chan', name: 'channel', dataType: 'VARCHAR', description: 'Communication channel used (e.g., Phone, Secure Chat, Email, Branch). Helps the bank analyze channel preferences and optimize support staffing.'})
CREATE (cIntNotes:Column {id: 'c_int_notes', name: 'agent_notes', dataType: 'TEXT', description: 'Free-text notes recorded by the support agent during the interaction. Often mined using NLP to extract sentiment and identify systemic product issues.'})
CREATE (tInteractions)-[:HAS_COLUMN]->(cIntId), (tInteractions)-[:HAS_COLUMN]->(cIntCustId), (tInteractions)-[:HAS_COLUMN]->(cIntChan), (tInteractions)-[:HAS_COLUMN]->(cIntNotes)

// tRiskEvents
CREATE (cReId:Column {id: 'c_re_id', name: 'event_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a detected risk or fraud event. Generated asynchronously by the streaming fraud engine when anomalous behavior is detected.'})
CREATE (cReCustId:Column {id: 'c_re_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer associated with the suspicious activity. Repeated risk events for a single customer will trigger an automatic account suspension.'})
CREATE (cReTxnId:Column {id: 'c_re_txn_id', name: 'transaction_id', dataType: 'UUID', description: 'Transaction identifier triggering the risk event, if applicable. Allows the fraud operations team to immediately reverse or block the specific funds transfer.'})
CREATE (cReRule:Column {id: 'c_re_rule', name: 'triggered_rule', dataType: 'VARCHAR', description: 'Name of the fraud rule or machine learning model that flagged the event. Vital for model governance and tracking false positive rates.'})
CREATE (cReSev:Column {id: 'c_re_sev', name: 'severity', dataType: 'VARCHAR', description: 'Calculated severity of the risk event (Low, Medium, High, Critical). Critical events bypass human review and execute immediate defensive actions.'})
CREATE (tRiskEvents)-[:HAS_COLUMN]->(cReId), (tRiskEvents)-[:HAS_COLUMN]->(cReCustId), (tRiskEvents)-[:HAS_COLUMN]->(cReTxnId), (tRiskEvents)-[:HAS_COLUMN]->(cReRule), (tRiskEvents)-[:HAS_COLUMN]->(cReSev)

// tFraudScores
CREATE (cFsCustId:Column {id: 'c_fs_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer evaluated by the machine learning fraud detection models. The score is continuously updated based on real-time streaming data.'})
CREATE (cFsProb:Column {id: 'c_fs_prob', name: 'fraud_probability', dataType: 'DECIMAL', description: 'Calculated probability of fraudulent behavior for the customer. Expressed as a float between 0.0 and 1.0; scores > 0.95 trigger automatic account locks.'})
CREATE (cFsModel:Column {id: 'c_fs_model', name: 'model_version', dataType: 'VARCHAR', description: 'Version of the machine learning model used for scoring. Tracked meticulously for model drift analysis and regulatory auditability.'})
CREATE (tFraudScores)-[:HAS_COLUMN]->(cFsCustId), (tFraudScores)-[:HAS_COLUMN]->(cFsProb), (tFraudScores)-[:HAS_COLUMN]->(cFsModel)

// tFactTxn
CREATE (cFtId:Column {id: 'c_ft_id', name: 'fact_txn_id', dataType: 'UUID', isPrimaryKey: true, description: 'Surrogate key for the transaction fact record in the enterprise data warehouse. Provides a stable identifier decoupled from the operational source systems.'})
CREATE (cFtCustKey:Column {id: 'c_ft_cust_key', name: 'dim_customer_key', dataType: 'INTEGER', description: 'Foreign key linking the transaction to a specific point-in-time version of the customer dimension table (Type 2 SCD).'})
CREATE (cFtAmt:Column {id: 'c_ft_amt', name: 'amount_usd', dataType: 'DECIMAL', description: 'Normalized transaction amount converted to USD. Essential for enterprise-wide rollups, profitability analysis, and executive dashboards.'})
CREATE (cFtDate:Column {id: 'c_ft_date', name: 'transaction_date_key', dataType: 'INTEGER', description: 'Surrogate key linking to the date dimension table. Enables complex time-series analysis like Year-Over-Year growth and holiday seasonality.'})
CREATE (tFactTxn)-[:HAS_COLUMN]->(cFtId), (tFactTxn)-[:HAS_COLUMN]->(cFtCustKey), (tFactTxn)-[:HAS_COLUMN]->(cFtAmt), (tFactTxn)-[:HAS_COLUMN]->(cFtDate)

// tDimCust
CREATE (cDcKey:Column {id: 'c_dc_key', name: 'customer_key', dataType: 'INTEGER', isPrimaryKey: true, description: 'Surrogate key for the customer dimension record. Uniquely identifies a specific version of the customer profile in the data warehouse.'})
CREATE (cDcId:Column {id: 'c_dc_id', name: 'source_customer_id', dataType: 'UUID', description: 'Original operational source system customer identifier (Natural Key). Used to trace the analytics record back to the core banking ledger.'})
CREATE (cDcSeg:Column {id: 'c_dc_seg', name: 'marketing_segment', dataType: 'VARCHAR', description: 'Marketing and behavioral segment assigned to the customer. Calculated offline using clustering algorithms and used for targeted marketing campaigns.'})
CREATE (cDcClv:Column {id: 'c_dc_clv', name: 'lifetime_value', dataType: 'DECIMAL', description: 'Estimated Customer Lifetime Value (CLV). A predictive metric forecasting the total net profit attributed to the entire future relationship with the customer.'})
CREATE (tDimCust)-[:HAS_COLUMN]->(cDcKey), (tDimCust)-[:HAS_COLUMN]->(cDcId), (tDimCust)-[:HAS_COLUMN]->(cDcSeg), (tDimCust)-[:HAS_COLUMN]->(cDcClv)

// tSar
CREATE (cSarId:Column {id: 'c_sar_id', name: 'sar_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a Suspicious Activity Report (SAR). Represents a formal legal document prepared for financial intelligence authorities.'})
CREATE (cSarCustId:Column {id: 'c_sar_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer who is the subject of the SAR. The bank is legally prohibited from informing the customer that this report has been filed (Tipping Off).'})
CREATE (cSarAmt:Column {id: 'c_sar_amt', name: 'suspicious_amount', dataType: 'DECIMAL', description: 'Total monetary amount involved in the suspicious activity. Aggregated across multiple transactions that formed the suspicious pattern.'})
CREATE (cSarNarr:Column {id: 'c_sar_narr', name: 'narrative', dataType: 'TEXT', description: 'Detailed narrative describing the suspicious behavior. Carefully drafted by AML analysts to explain the typology and methodology of the suspected crime.'})
CREATE (cSarFiled:Column {id: 'c_sar_filed', name: 'filed_date', dataType: 'DATE', description: 'Date the SAR was officially filed with the regulatory body (e.g., FinCEN). Used to measure compliance against strict regulatory reporting deadlines.'})
CREATE (tSar)-[:HAS_COLUMN]->(cSarId), (tSar)-[:HAS_COLUMN]->(cSarCustId), (tSar)-[:HAS_COLUMN]->(cSarAmt), (tSar)-[:HAS_COLUMN]->(cSarNarr), (tSar)-[:HAS_COLUMN]->(cSarFiled)

// tCapAdq
CREATE (cCaDate:Column {id: 'c_ca_date', name: 'report_date', dataType: 'DATE', isPrimaryKey: true, description: 'As-of date for the capital adequacy calculation. Financial institutions must prove they hold sufficient capital against their risk exposure on this date.'})
CREATE (cCaRwa:Column {id: 'c_ca_rwa', name: 'risk_weighted_assets', dataType: 'DECIMAL', description: 'Total Risk-Weighted Assets (RWA) computed across the portfolio. Different asset classes (mortgages, corporate loans) carry different risk weights dictated by Basel III.'})
CREATE (cCaTier1:Column {id: 'c_ca_tier1', name: 'tier1_capital', dataType: 'DECIMAL', description: 'Tier 1 core capital held by the institution. Represents the highest quality equity capital and disclosed reserves that can absorb immediate losses.'})
CREATE (cCaRatio:Column {id: 'c_ca_ratio', name: 'cet1_ratio', dataType: 'DECIMAL', description: 'Common Equity Tier 1 (CET1) ratio. A paramount regulatory metric calculated as Tier 1 Capital divided by RWA, indicating the bank\\'s financial strength.'})
CREATE (tCapAdq)-[:HAS_COLUMN]->(cCaDate), (tCapAdq)-[:HAS_COLUMN]->(cCaRwa), (tCapAdq)-[:HAS_COLUMN]->(cCaTier1), (tCapAdq)-[:HAS_COLUMN]->(cCaRatio)

// tCards
CREATE (cCardNum:Column {id: 'c_card_num', name: 'card_number_hash', dataType: 'VARCHAR', isPrimaryKey: true, description: 'Cryptographic hash of the Primary Account Number (PAN). The raw 16-digit card number is strictly prohibited from being stored in cleartext (PCI-DSS compliance).'})
CREATE (cCardAcctId:Column {id: 'c_card_acct_id', name: 'account_id', dataType: 'UUID', description: 'Checking or credit account linked to the physical/virtual card. All authorized card transactions will ultimately settle against this ledger account.'})
CREATE (cCardStatus:Column {id: 'c_card_status', name: 'card_status', dataType: 'VARCHAR', description: 'Current status of the card (Active, Blocked, Expired, Stolen). Transactions on Stolen or Blocked cards are instantly declined at the point of sale.'})
CREATE (cCardExp:Column {id: 'c_card_exp', name: 'expiry_mmyy', dataType: 'VARCHAR', description: 'Expiration date of the card in MM/YY format. Used during transaction authorization to ensure the physical plastic is still within its validity period.'})
CREATE (tCards)-[:HAS_COLUMN]->(cCardNum), (tCards)-[:HAS_COLUMN]->(cCardAcctId), (tCards)-[:HAS_COLUMN]->(cCardStatus), (tCards)-[:HAS_COLUMN]->(cCardExp)

// tCardTxn
CREATE (cCtxId:Column {id: 'c_ctx_id', name: 'auth_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a card authorization request. Generated at the moment the customer swipes or taps their card at a merchant terminal.'})
CREATE (cCtxCardNum:Column {id: 'c_ctx_card_num', name: 'card_number_hash', dataType: 'VARCHAR', description: 'Hash of the card PAN used for the authorization. Matched against the master cards table to verify the card is active and has sufficient limit.'})
CREATE (cCtxAmt:Column {id: 'c_ctx_amt', name: 'auth_amount', dataType: 'DECIMAL', description: 'Requested authorization amount in the local merchant currency. This amount is memo-posted (held) on the customer account until the transaction officially clears.'})
CREATE (cCtxMerch:Column {id: 'c_ctx_merch', name: 'merchant_category_code', dataType: 'VARCHAR', description: 'Merchant Category Code (MCC) classifying the type of business (e.g., 5411 for Grocery). Used extensively to apply reward points and block restricted purchases.'})
CREATE (tCardTxn)-[:HAS_COLUMN]->(cCtxId), (tCardTxn)-[:HAS_COLUMN]->(cCtxCardNum), (tCardTxn)-[:HAS_COLUMN]->(cCtxAmt), (tCardTxn)-[:HAS_COLUMN]->(cCtxMerch)

// tNotifs
CREATE (cNotId:Column {id: 'c_not_id', name: 'notification_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for an outgoing customer notification. Tracks the delivery status of SMS, Email, and Push messages sent via the communications gateway.'})
CREATE (cNotCustId:Column {id: 'c_not_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer receiving the notification. Links the communication back to the customer profile for auditing and compliance with opt-out preferences.'})
CREATE (cNotType:Column {id: 'c_not_type', name: 'type', dataType: 'VARCHAR', description: 'Category of the notification (e.g., Security Alert, Marketing, Statement). Security alerts bypass marketing opt-outs as they are considered mandatory operational communications.'})
CREATE (cNotSent:Column {id: 'c_not_sent', name: 'sent_at', dataType: 'TIMESTAMP', description: 'Exact timestamp when the notification was successfully dispatched to the carrier or email provider. Used to measure system latency and SLA adherence.'})
CREATE (tNotifs)-[:HAS_COLUMN]->(cNotId), (tNotifs)-[:HAS_COLUMN]->(cNotCustId), (tNotifs)-[:HAS_COLUMN]->(cNotType), (tNotifs)-[:HAS_COLUMN]->(cNotSent)

// tContracts
CREATE (cConId:Column {id: 'c_con_id', name: 'contract_id', dataType: 'UUID', isPrimaryKey: true, description: 'Unique identifier for a signed legal document or contract. Represents a legally binding agreement between the bank and the customer.'})
CREATE (cConCustId:Column {id: 'c_con_cust_id', name: 'customer_id', dataType: 'UUID', description: 'Customer who electronically signed or wet-signed the contract. Essential for enforcing the terms of service and recovering debts in the event of default.'})
CREATE (cConUrl:Column {id: 'c_con_url', name: 's3_url', dataType: 'VARCHAR', description: 'Secure URI (e.g., Amazon S3) pointing to the archived PDF document. The storage bucket is highly restricted and encrypted at rest with KMS keys.'})
CREATE (cConSigned:Column {id: 'c_con_signed', name: 'signed_date', dataType: 'DATE', description: 'Date the contract was officially signed and executed. This date marks the commencement of the legal obligations for both parties.'})
CREATE (tContracts)-[:HAS_COLUMN]->(cConId), (tContracts)-[:HAS_COLUMN]->(cConCustId), (tContracts)-[:HAS_COLUMN]->(cConUrl), (tContracts)-[:HAS_COLUMN]->(cConSigned)


// ==========================================
// 4. CREATE LINEAGE FLOWS
// ==========================================

// User Creation to Core Customer
CREATE (cUserId)-[:FLOWS_TO {method: 'Kafka Topic', transformation: '1:1 Mapping'}]->(cCustId)
CREATE (cUserEmail)-[:FLOWS_TO {method: 'Kafka Topic', transformation: '1:1 Mapping'}]->(cCustName) // Simplified

// Device Fingerprint to Fraud
CREATE (cDevFp)-[:FLOWS_TO {method: 'API Gateway', transformation: 'Hash to Feature Vector'}]->(cFsProb)

// Account Creation to Cards
CREATE (cAcctId)-[:FLOWS_TO {method: 'Message Queue', transformation: 'Trigger Card Issuance'}]->(cCardAcctId)

// KYC Validation to Core Risk Rating
CREATE (cCustTaxId)-[:FLOWS_TO {method: 'Batch Sync', transformation: 'Lookup against Sanctions'}]->(cWlCustId)
CREATE (cWlMatch)-[:FLOWS_TO {method: 'Rules Engine', transformation: 'High Match = High Risk'}]->(cCustRisk)

// Transactions to Data Warehouse (ETL)
CREATE (cTxnAmt)-[:FLOWS_TO {method: 'Airflow DAG', transformation: 'Currency Conversion to USD'}]->(cFtAmt)
CREATE (cTxnAcctId)-[:FLOWS_TO {method: 'Airflow DAG', transformation: 'Lookup Customer Key'}]->(cFtCustKey)
CREATE (cTxnTs)-[:FLOWS_TO {method: 'Airflow DAG', transformation: 'Extract Date Key'}]->(cFtDate)

// Transactions to Fraud
CREATE (cTxnAmt)-[:FLOWS_TO {method: 'Kafka Stream', transformation: 'Velocity Check (1h window)'}]->(cFsProb)
CREATE (cTxnType)-[:FLOWS_TO {method: 'Kafka Stream', transformation: 'Feature Extraction'}]->(cFsProb)
CREATE (cTxnAcctId)-[:FLOWS_TO {method: 'Kafka Stream', transformation: 'Graph Centrality'}]->(cFsProb)

// Fraud Scores back to Core
CREATE (cFsProb)-[:FLOWS_TO {method: 'API Push', transformation: 'If > 0.95 Block Account'}]->(cAcctStatus)

// Transactions and Risk to SAR (Regulatory Reporting)
CREATE (cTxnAmt)-[:FLOWS_TO {method: 'Nightly Batch', transformation: 'Sum over 30 days > $10k'}]->(cSarAmt)
CREATE (cFsProb)-[:FLOWS_TO {method: 'Rules Engine', transformation: 'If Fraud and High Value -> File SAR'}]->(cSarNarr)

// Credit Scoring Lineage
CREATE (cAppIncome)-[:FLOWS_TO {method: 'Spark Job', transformation: 'DTI Ratio Calculation'}]->(cScoreInt)
CREATE (cScoreFico)-[:FLOWS_TO {method: 'Spark Job', transformation: 'Weighted Average'}]->(cScoreInt)
CREATE (cScoreInt)-[:FLOWS_TO {method: 'Decision Matrix', transformation: 'Approve/Deny'}]->(cAppStatus)

// Balances to Capital Adequacy
CREATE (cBalAmt)-[:FLOWS_TO {method: 'Monthly ETL', transformation: 'Aggregate by Risk Weighting'}]->(cCaRwa)

// Support Tickets to Interactions
CREATE (cTktId)-[:FLOWS_TO {method: 'CDC', transformation: 'Log Ticket Creation'}]->(cIntNotes)

// Card Authorizations to Core Ledger
CREATE (cCtxAmt)-[:FLOWS_TO {method: 'Clearing & Settlement', transformation: 'Settle and Post'}]->(cTxnAmt)
CREATE (cCardAcctId)-[:FLOWS_TO {method: 'Clearing & Settlement', transformation: 'Lookup Core Account'}]->(cTxnAcctId)

// Payments to Core Ledger
CREATE (cTrfAmt)-[:FLOWS_TO {method: 'Payment Hub', transformation: 'Debit/Credit Double Entry'}]->(cTxnAmt)
CREATE (cTrfSrc)-[:FLOWS_TO {method: 'Payment Hub', transformation: 'Lookup Account'}]->(cTxnAcctId)

// Notifications driven by Account/Transaction Status
CREATE (cAcctStatus)-[:FLOWS_TO {method: 'Event Listener', transformation: 'Template Rendering'}]->(cNotType)
CREATE (cTxnType)-[:FLOWS_TO {method: 'Event Listener', transformation: 'Template Rendering'}]->(cNotType)

// Document Management driven by Loans/KYC
CREATE (cAppStatus)-[:FLOWS_TO {method: 'Webhook', transformation: 'Generate PDF Contract on Approval'}]->(cConUrl)
CREATE (cDocId)-[:FLOWS_TO {method: 'Webhook', transformation: 'Store Verification Proof'}]->(cConUrl)
`;

        await session.run(createGraphQuery);
        console.log('✅ Successfully seeded a complex real-world Banking Data Lineage!');
    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await session.close();
        process.exit(0);
    }
};

seedData();