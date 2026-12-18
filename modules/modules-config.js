const modules = {
 suppliers: {
  title:"Supplier Management", icon:"🏭",
  description:"Manage supplier profiles and business relationships.",
  fields:["Supplier Name","Contact Person","Phone","Email","Address","Payment Terms"],
  keys:["name","contact","phone","email","address","terms"]
 },
 procurement: {
  title:"Procurement Management", icon:"🛒",
  description:"Record purchase orders and procurement activities.",
  fields:["Purchase Order","Supplier","Product","Quantity","Unit Cost","Order Status"],
  keys:["order","supplier","product","quantity","cost","status"]
 },
 invoicing: {
  title:"Invoicing & Receipts", icon:"🧾",
  description:"Manage customer invoices and payment records.",
  fields:["Invoice Number","Customer","Description","Amount (KES)","Due Date","Payment Status"],
  keys:["invoice","customer","description","amount","dueDate","status"]
 },
 finance: {
  title:"Financial Management", icon:"💰",
  description:"Record and monitor business financial activities.",
  fields:["Transaction Reference","Transaction Type","Description","Amount (KES)","Transaction Date"],
  keys:["reference","type","description","amount","date"]
 },
 employees: {
  title:"Employee Management", icon:"👥",
  description:"Maintain employee and departmental records.",
  fields:["Employee Name","Employee ID","Department","Position","Phone","Employment Status"],
  keys:["name","employeeId","department","position","phone","status"]
 },
 audit: {
  title:"Audit Trail", icon:"📋",
  description:"Review activities recorded within this module centre.",
  fields:[],
  keys:[]
 },
 backup: {
  title:"Backup & Recovery", icon:"💾",
  description:"Export and restore a copy of module-centre records.",
  fields:[],
  keys:[]
 }
};
