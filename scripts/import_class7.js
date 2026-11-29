import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "34,34,ASHISH KALA,,7 th,MARS,,6350398142,,,Male,2014-07-21,STSC,,,,,,39,147,Himalaya,34,15,,DAGROLI,,DILBAG,,,,USHA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "35,35,SAKSHI,,7 th,VENUS,yogeshsheoran99@gmail.com,9812842134,,,Female,2014-07-15,GEN,,,,,,41,150,Arawali,,,,BERLA,,YOGESH,,,,MEENU,,,,6500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "36,36,BARKHA,,7 th,VENUS,,9813245753,,,Female,2014-09-16,GEN,,,,,,40,153,Nilgiri,63,52,,NIMAR,,SUMIT KUMAR,,,,MONIKA,,,,18300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "38,38,KAMNA,,7 th,VENUS,rinku.dudi1989@gmail.com,9812318266,,,Female,2014-08-09,GEN,,,O+,,,39,150,Arawali,58,46,,M.HARIYA,,RINKU,,,,KAVITA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "40,40,GAURAV,,7 th,MARS,,9050026427,,,Male,2013-05-31,GEN,,,,,,29,136.97,Arawali,84,76,,BERLA,,BHUP SINGH,,,,MANJEET KUMARI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "41,41,PRATEEK,,7 th,VENUS,ranveerjeet25@gmail.com,9813153153,,,Male,2014-09-24,GEN,,,,,,32,145,Nilgiri,16,8,,BERLA,,RANVEER,,,,MANJIT KOUR,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "42,42,YASHIKA,,7 th,VENUS,chanchaldeviq12@gamil.com,9812627479,,,Female,2013-08-18,GEN,,,,,,34,140,Nilgiri,35,22,,BERLA,,PRADEEP,,,,CHANCHAL,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "44,44,HIMANSHU,,7 th,VENUS,vijenderkayidan336@gmail.com,8221931736,,,Male,2014-09-19,GEN,,,O+,,,47,151,Nilgiri,,,,DAGROLI,,VIJENDER,,,,SUMAN KUMARI,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "45,45,DEVESH,,7 th,MARS,,9991023743,,,Male,2014-05-25,BC- B,,,,,,29,138,Shivalik,10,20,,NIHALGARH,,MAHENDER KUMAR,,,,SHEELA,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "46,46,VINIT,,7 th,MARS,,9992173091,,,Male,2014-12-05,GEN,,,,,,26,133,Arawali,4,21,,DHANASRI,,RAVINDER,,,,KAVITA,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "47,47,SNEHA,,7 th,VENUS,dhindhwalrambir@gmail.com,9813405991,,,Female,2014-02-21,GEN,,,AB-,,,38,153,Himalaya,16,8,,BADRAI,,RAMBIR,,,,SONU,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "49,49,MANSI KALIRAWANA,,7 th,VENUS,somvirsingh116@gmail.com,9518231272,,,Female,2014-08-04,GEN,,,,,,28,145,Arawali,34,15,,DAGROLI,,SOMVIR SINGH,,,,JYOTI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "50,50,MANEET,,7 th,VENUS,sonasan61@gmail.com,9050431146,,,Male,2015-04-28,GEN,,,,,,31,145,Arawali,,,,KADMA,,DINESH KUMAR,,,,SONU KUMARI,,,,20000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "52,52,AMIT,,7 th,MARS,,8053607790,,,Male,2012-06-18,GEN,,,,,,32,143,Nilgiri,72,61,,SHISWALA,,RAJESH,,,,SUMAN,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "53,53,SHIYA,,7 th,MARS,,8397863481,,,Female,2014-08-06,GEN,,,,,,32,138,Arawali,33,11,,BERLA,,SUKHBIR,,,,KAVITA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "55,55,RONAK,,7 th,MARS,,8059939172,,,Male,2014-09-27,STSC,,,,,,26,140,Arawali,,,,NANDHA,,VIKRAM SINGH,,,,REKHA DEVI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "56,56,HAPPY,,7 th,VENUS,sheoranasha151@gmail.com,9050216682,,,Male,2012-12-29,GEN,,,,,,40,151,Shivalik,35,22,,BERLA,,NAVDEEP,,,,ASHA,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "58,58,MANSI,,7 th,MARS,,8930581595,,,Female,2014-08-26,GEN,,,,,,46,150,Shivalik,72,61,,SHISWALA,,ANTRAM,,,,POOJA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "59,59,ABHIMANYU,,7 th,VENUS,rsheoran2011@gmail.com,8571024539,,,Male,2014-04-29,GEN,,,,,,44,151,Arawali,,,,BERLA,,RAHUL KUMAR,,,,MANISHA,,,,12300,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "61,61,KRISHA,,7 th,MARS,,8839329557,,,Female,2015-05-22,GEN,,,,,,32,141,Himalaya,,,,BERLA,,ASHOK KUMAR,,,,RITU KUMARI,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "64,64,NITIN,,7 th,MARS,,9812738129,,,Male,2014-10-27,GEN,,,,,,28,144.99,Arawali,58,46,,M.HARIYA,,KULDEEP,,,,NEELAM,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "65,65,YOGITA,,7 th,MARS,,8930528400,,,Female,2013-12-31,GEN,,,,,,30,140,Himalaya,,,,DAGROLI,,PAREEP KUMAR,,,,SUMAN,,,,12700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "66,66,SAMEER,,7 th,VENUS,sameersheoran1401@gmail.com,8930137238,,,Male,2014-09-05,GEN,,,,,,36,147,Nilgiri,84,76,,BERLA,,DHARMESH,,,,SAVITA,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "71,71,NILAKSHI,,7 th,VENUS,jyotisheoranberl@gmail.com,9991683244,,,Female,2014-09-29,GEN,,,,,,29,143,Nilgiri,16,8,,BERLA,,SURENDER SINGH,,,,JYOTI,,,,14700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "72,72,RATIN,,7 th,MARS,,9812206796,,,Male,2014-02-08,STSC,,,,,,30,141,Nilgiri,58,46,,M.HARIYA,,ANIL,,,,RAJ KAMAL,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "298,298,ISHU,,7 th,MARS,,9991853008,,,Female,2014-10-11,BC- B,,,,,,54,157,Nilgiri,,,,DADRI,,SUNIL KUMAR YADAV,,,,POONAM,,,,13100,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "301,301,NEHA,,7 th,VENUS,sonusheora70812@gmail.com,8816805851,,,Female,2013-08-08,GEN,,,O+,,,45,153,Shivalik,47,34,,BADHRA,,VIKASH,,,,PRAVEEN LATA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "370,370,ANSH,,7 th,VENUS,kumarvijaypichpa321@gmail.com,9813154413,,,Male,2014-01-02,GEN,,,O-,,,31,145,Nilgiri,65,54,,PICHOPA KHURD,,VIJAY,,,,MUNESH,,,,13850,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "372,372,PRINSH,,7 th,VENUS,,9812136431,,,Male,2013-07-06,GEN,,,,,,49,154,Himalaya,65,54,,PICHOPA KHURD,,CHARAN SINGH,,,,ANJU,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "393,393,ISHU,,7 th,MARS,,9991886642,,,Female,2014-07-21,GEN,,,,,,38,145,Arawali,69,58,,RUDROL,,SUNIL,,,,KAVITA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "403,403,RISHABH KALA,,7 th,MARS,,9350622570,,,Male,2014-11-22,STSC,,,,,,27,137,Shivalik,34,15,,DAGROLI,,RINKU KUMAR,,,,MONIKA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "415,415,HIMANSHU,,7 th,MARS,,9671753609,,,Male,2014-07-01,GEN,,,,,,43,146,Himalaya,33,11,,BERLA,,SANJAY,,,,POOJA,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "441,441,KRISH,,7 th,MARS,,9817175923,,,Male,2015-02-25,GEN,,,,,,34,143.98,Nilgiri,15,7,,BALALI,,RAJESH KUMAR,,,,ANITA,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "447,447,KARISH,,7 th,VENUS,kavishthalor129@gmail.com,9306003280,,,Male,2014-02-12,GEN,,,O-,,,56,154,Nilgiri,49,36,,KADMA,,SANDEEP KUMAR,,,,ANNU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "598,598,VINIT KUMAR,,7 th,MARS,,9813506343,,,Male,2014-08-19,GEN,,,,,,33,147,Shivalik,49,36,,KADMA,,DEVENDER SINGH,,,,DARSHANA,,,,15200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "604,604,KIRTI,,7 th,VENUS,kirtikr08@gmail.com,7027474151,,,Female,2013-07-08,BC- B,,,AB-,,,33,150,Nilgiri,49,36,,KADMA,,VIKASH,,,,SHARMILA DEVI,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "727,727,YASH BHAMBHU,,7 th,MARS,,8059088893,,,Male,2014-10-27,GEN,,,,,,38,146,Nilgiri,63,52,,BADESHRA,,PARVESH KUMAR,,,,SOMVATI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "730,730,NAITIK DHINDHWAL,,7 th,VENUS,mn236282@gmail.com,9813140989,,,Male,2014-07-09,GEN,,,,,,35,144,Nilgiri,16,8,,BARAI,,VIJAY KUMAR,,,,MANISHA,,,,13000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "733,733,VICKY POONIA,,7 th,VENUS,ravinderpuniaass@gmail.com,9813245869,,,Male,2014-03-08,GEN,,,,,,33,147,Shivalik,84,76,,BERLA,,RAVINDER KUMAR,,,,MEHARVINE,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "735,735,MAHI,,7 th,MARS,,9350670934,,,Female,2014-05-07,GEN,,,,,,41,151,Arawali,51,38,,KALALI,,NARENDER,,,,MUNESH,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "744,744,MAISHA,,7 th,VENUS,sanjay7890298131@gmail.com,8930078902,,,Female,2014-06-04,GEN,,,O+,,,34,134,Himalaya,45,32,,JEWALI,,SANJAY,,,,KAVITA,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "759,759,ISHANT,,7 th,MARS,,8930683536,,,Male,2014-03-07,GEN,,,,,,43,146,Himalaya,,,,DAGROLI,,PARDEEP,,,,SUMMA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "834,834,NAMAN,,7 th,MARS,,9991772177,,,Male,2014-03-22,GEN,,,,,,44,147,Shivalik,16,8,,BADRAI,,HANSRAJ,,,,SUSHILA,,,,15200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "25701,25701,Komal,,7 th,VENUS,phogatsidhu7@gmail.com,8199991076,,,Female,2014-03-11,GEN,,Hindu,B+,,,35,157,Arawali,,,,Tikan Kalan,,SUKHENDER,,,,PRIYANKA,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "26701,26701,ANSHU,,7 th,MARS,,8053364004,,,Female,2014-08-17,GEN,,,,,,64,151,Himalaya,82,72,,KANHRA,,AMIT,,,,MUNNI,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "26702,26702,AKSHIT,,7 th,MARS,,9416891378,,,Male,2014-02-04,GEN,,,,,,34,148,Shivalik,19,13,,CHANDWAS,,SATISH KUMAR,,,,SAROJ KUMARI,,,,14350,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "26703,26703,HARSHIT,,7 th,MARS,,9991724344,,,Male,2015-03-02,GEN,,,,,,34,152,Himalaya,16,8,,BERLA,,SANJU,,,,POONAM,,,,13500,,,,,No,No,No,No,No,No,No,Non-RTE,",
];

const headerCols = [
  "Adm No", "Roll No", "First Name", "Last Name", "Class", "Section", "Email", "Mobile",
  "Aadhar Number", "PEN Number", "Gender", "DOB", "Caste", "Category", "Religion", "Blood Group",
  "Admission Date", "Measurement Date", "Weight", "Height", "House", "Route List", "Pickup Point",
  "Hostel", "Address", "Room No", "Father Name", "Father Phone", "Father Email", "Father Occupation",
  "Mother Name", "Mother Phone", "Mother Email", "Mother Occupation", "Discount Amt",
  "Bank Account No", "Bank Account Holder", "Bank IFSC", "Bank Name", "Aadhaar (Doc)",
  "Birth Cert (Doc)", "Bank Passbook (Doc)", "SSSMID (Doc)", "Marksheet (Doc)",
  "Transfer Certificate (TC)", "Other Documents", "RTE Status", "RTE App No"
];

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

async function main() {
  const parsedStudents = [];

  for (let i = 0; i < rawRows.length; i++) {
    const cols = parseCsvLine(rawRows[i]);
    const rowObj = {};
    headerCols.forEach((h, idx) => {
      rowObj[h] = cols[idx] ?? "";
    });

    const admNo = rowObj["Adm No"];
    const rollNo = rowObj["Roll No"] || admNo;
    const firstName = rowObj["First Name"];
    const lastName = rowObj["Last Name"];
    const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

    let section = (rowObj["Section"] || "").toUpperCase();
    if (section === "MARS") section = "Mars";
    else if (section === "VENUS") section = "Venus";

    let house = rowObj["House"] || "";
    if (house.toLowerCase() === "arawali") house = "Aravali";

    const dob = rowObj["DOB"] || "";
    let admissionDate = rowObj["Admission Date"] || "";
    if (admissionDate.startsWith("0026-")) {
      admissionDate = "2026-" + admissionDate.slice(5);
    }

    let category = (rowObj["Category"] || rowObj["Caste"] || "General").trim();
    if (category === "GEN") category = "General";
    else if (category === "STSC" || category === "SC") category = "SC";
    else if (category === "BC-A" || category === "BC-B" || category === "BC- B" || category === "OBC") category = "OBC";

    const address = (rowObj["Address"] || "").trim();
    let email = (rowObj["Email"] || rowObj["Father Email"] || "").toLowerCase().trim();
    email = email.replace(/@gmai\.com$/, "@gmail.com").replace(/@gamil\.com$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "7",
      section,
      house,
      gender: rowObj["Gender"] || "",
      bloodGroup: rowObj["Blood Group"] || "",
      category,
      motherName: rowObj["Mother Name"] || "",
      fatherName: rowObj["Father Name"] || "",
      dob,
      address,
      mobile: rowObj["Mobile"] || "",
      email,
      admissionDate,
      active: true,
    };

    const errs = validateStudent(student);
    if (student.email && !/^[^\s@]{1,100}@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(student.email)) {
      errs.push("Invalid email: " + student.email);
    }
    if (errs.length > 0) {
      console.error(`Validation error on row ${i + 1} (${admNo} - ${fullName}):`, errs);
      process.exit(1);
    }
    parsedStudents.push(student);
  }

  console.log(`Validated ${parsedStudents.length} students for Class 7 (Mars & Venus).`);

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment.");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  let insertedCount = 0;
  let updatedCount = 0;

  for (const stu of parsedStudents) {
    const existing = await Student.findOne({ admissionNo: stu.admissionNo });
    if (existing) {
      await Student.updateOne({ admissionNo: stu.admissionNo }, { $set: stu });
      updatedCount++;
    } else {
      await Student.create(stu);
      insertedCount++;
    }
  }

  console.log(`Import finished: ${insertedCount} inserted, ${updatedCount} updated.`);

  const marsCount = await Student.countDocuments({ className: "7", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "7", section: "Venus", active: true });
  const totalClass7 = await Student.countDocuments({ className: "7", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 7 Mars active: ${marsCount}, Venus active: ${venusCount}, Total Class 7 active: ${totalClass7}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class7-students",
    target: "Class 7 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Class 7 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 7 Students");
  ws.columns = [
    { header: "Admission No", key: "admissionNo", width: 15 },
    { header: "Roll No", key: "rollNo", width: 12 },
    { header: "Student Name", key: "name", width: 24 },
    { header: "Class", key: "className", width: 10 },
    { header: "Section", key: "section", width: 12 },
    { header: "Gender", key: "gender", width: 12 },
    { header: "DOB", key: "dob", width: 14 },
    { header: "House", key: "house", width: 15 },
    { header: "Category", key: "category", width: 14 },
    { header: "Father Name", key: "fatherName", width: 24 },
    { header: "Mother Name", key: "motherName", width: 24 },
    { header: "Mobile", key: "mobile", width: 16 },
    { header: "Email", key: "email", width: 28 },
    { header: "Address", key: "address", width: 25 },
    { header: "Admission Date", key: "admissionDate", width: 16 },
  ];
  parsedStudents.forEach((stu) => ws.addRow(stu));

  const exportDir = path.resolve("./server/uploads");
  if (!fs.existsSync(exportDir)) fs.mkdirSync(exportDir, { recursive: true });
  await wb.xlsx.writeFile(path.join(exportDir, "Class_7_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
