// Hand-authored synthetic demonstration only. No owner/private media or ledger.
export const CATEGORIES={GROCERIES:'Groceries',DINING:'Dining Out',TRANSPORT:'Transport',SHOPPING:'Shopping',UTILITIES:'Utilities',ENTERTAINMENT:'Entertainment',TRAVEL:'Travel',OTHER:'Other'};
export const mockAvatars=[{id:'demo-alpha',name:'Demo Alpha',balance:11,synthetic:true},{id:'demo-beta',name:'Demo Beta',balance:1,synthetic:true}];
export const mockCards=[
 {id:1,avatarId:'demo-alpha',cardHolder:'Demo Alpha',cardType:'debit',accountType:'Debit',type:'Visa',status:'Active',balance:11,availableBalance:11,last4:'0001',number:'DEMO 0001',fullNumber:'DEMO 0001',limit:0,rewardsBalance:0,rewardsWithdrawalHistory:[],paymentHistory:[],interestRate:0,synthetic:true},
 {id:2,avatarId:'demo-alpha',cardHolder:'Demo Alpha',cardType:'credit',accountType:'Credit',type:'Visa',status:'Active',balance:0,limit:100,creditLimit:100,availableCredit:100,currentBalance:0,statementBalance:0,minPayment:0,last4:'0002',number:'DEMO 0002',fullNumber:'DEMO 0002',rewardsBalance:0,rewardsWithdrawalHistory:[],paymentHistory:[],interestRate:0,synthetic:true},
 {id:3,avatarId:'demo-beta',cardHolder:'Demo Beta',cardType:'debit',accountType:'Debit',type:'Visa',status:'Active',balance:1,availableBalance:1,last4:'0003',number:'DEMO 0003',fullNumber:'DEMO 0003',limit:0,rewardsBalance:0,rewardsWithdrawalHistory:[],paymentHistory:[],interestRate:0,synthetic:true}
];
const record=(seq,sizeBytes)=>({seq,blockHash:'0'.repeat(64),prevHash:'0'.repeat(64),signature:'UNVERIFIED-DEMO-FIELD',runningBalance:seq+1,fileName:'synthetic-unavailable-media',uri:'',thumbnailUri:'',sizeBytes,verification:'not-verified',synthetic:true});
export const mockTransactions=[
 {id:1,cardId:1,cardLast4:'0001',merchantName:'Synthetic image credit',amount:1,date:'2026-01-01',status:'Completed',category:'Other',hypercore:record(0,100),synthetic:true},
 {id:2,cardId:1,cardLast4:'0001',merchantName:'Synthetic video credit',amount:10,date:'2026-01-02',status:'Completed',category:'Other',hypercore:record(1,200),synthetic:true},
 {id:3,cardId:3,cardLast4:'0003',merchantName:'Synthetic image credit',amount:1,date:'2026-01-03',status:'Completed',category:'Other',hypercore:record(0,100),synthetic:true}
];
export const mockUser={name:'Demo Operator',synthetic:true};
export const mockBankAccounts=[{id:'demo-account',type:'Demo',accountNumber:'DEMO ONLY',balance:0,synthetic:true}];
