import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import ExcelJS from "exceljs";
import { Student, Audit } from "../server/src/models.js";
import { validateStudent } from "../shared/engine.js";

dotenv.config();

const rawRows = [
  "150,150,TEJASWI AARYA,,10 th,VENUS,aryalalit313@gmail.com,9671904148,,,Male,2010-09-13,BC-A,,,,,,64,181,Arawali,69,58,,RUDROL,,LALIT PARKASH,,,,,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "152,152,NIKITA,,10 th,VENUS,singladarshan545@gmail.cm,9050045941,,,Female,2011-10-28,,,,,,,42,156,Shivalik,33,11,,BERLA,,DARSHAN KUMAR,,,,MAMTA,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "157,157,PRAAKSHI,,10 th,MARS,,8816861339,,,Female,2010-05-24,GEN,,,,2017-04-01,,43,151,Arawali,84,76,,BERLA,,DINESH,,,,ANITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "160,160,MOHIT,,10 th,VENUS,manjeet9813667603@gmail.com,9813667603,,,Male,2012-02-09,,,,,,,67,162,Arawali,33,11,,BERLA,,MANOJ KUMAR,,,,MANJEET KAUR,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "164,164,RAKHI,,10 th,VENUS,jaipalyadav9722@gmail.com,9671578896,,,Female,2011-03-14,BC- B,,,,,,56,164,Arawali,10,20,,NIHALGARH,,JAIPAL,,,,SUMAN,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "165,165,MONU,,10 th,VENUS,sheoranmonu717@gmail.com,9728271819,,,Male,2010-07-27,GEN,,,,,,52,168,Arawali,35,22,,BERLA,,KRISHAN,,,,SUSHILA,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "167,167,MANVI,,10 th,MARS,,9919997865,,,Female,2010-06-09,STSC,,,,2017-04-01,,40,152,Shivalik,,,,FARIDAPUR,,AMIT KUMAR,,,,ARTI SAGAR,,,,15900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "169,169,SONAKSHI,,10 th,VENUS,jyotisheoranberla@gmail.com,9991683244,,,Female,2011-01-08,GEN,,,,,,52,165,Nilgiri,16,8,,BERLA,,SURENDER SINGH,,,,JYOTI,,,,23400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "172,172,DIYA,,10 th,VENUS,drjaipalsheoran@gmail.com,8950321557,,,Female,2010-11-19,GEN,,,,,,55,165,Arawali,16,8,,BERLA,,JAIPAL,,,,BALA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "175,175,RITIKA,,10 th,VENUS,thalormanoj@gmail.com,9091358824,,,Female,2011-07-24,GEN,,,,,,50,159,Arawali,,,,DHANASRI,,MANOJ KUMAR,,,,ANITA,,,,16900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "325,325,SACHIN,,10 th,MARS,,9728115812,,,Male,2011-07-17,GEN,,,,2022-05-21,,58,171,Nilgiri,19,13,,CHANDWASS,,VIKASH,,,,USHA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "375,375,POOJA,,10 th,VENUS,kumarvijaypichopa321@gmail.com,9813154413,,,Female,2010-06-17,GEN,,,,2022-07-26,,37,151,Shivalik,65,54,,PICHOPA KHURD,,VIJAY,,,,MUNESH,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "389,389,RITU,,10 th,MARS,,9992173091,,,Female,2011-04-09,GEN,,,,2022-08-05,,39,150,Himalaya,,,,DHANASRI,,RAVINDER,,,,KAVITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "404,404,HARSH KUMAR KATEHA,,10 th,VENUS,dayasankaraji0@gmail.com,7898895218,,,Male,2011-09-10,GEN,,,,2022-09-23,,50,160,Himalaya,40,27,,BILHA MP,,DYASANKAR KATEHA,,,,RANI KATEHA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "448,448,MAHAK,,10 th,VENUS,sheenarani1232@gmail.com,9813398626,,,Female,2012-04-05,GEN,,,,2023-05-13,,54,159,Nilgiri,49,36,,KADMA,,SANDEEP KUMAR,,,,ANNU,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "489,489,NISHA,,10 th,VENUS,amitkadyan810@gmail.com,9813755385,,,Female,2011-05-11,GEN,,,,,,60,160,Nilgiri,34,15,,DAGROLI,,AMIT KUMAR,,,,NEETU,,,,17825,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "599,599,GEETU,,10 th,VENUS,dhillukadma1234@gmail.com,9813506343,,,Female,2011-07-18,GEN,,,,,,52,155,Shivalik,49,36,,KADMA,,DEVENDER,,,,DARSHANA,,,,18250,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "743,743,ANJALI,,10 th,MARS,,9671852002,,,Female,2010-07-08,GEN,,,,2025-05-14,,50,158,Himalaya,66,55,,PACHGAON,,SOMVIR,,,,MONIKA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "863,863,BHARTI,,10 th,VENUS,devikripa174@gmail.com,8685806831,,,Female,2011-11-27,GEN,,,,,,51,160,Shivalik,20,16,,DALAWASS,,SANDEEP KUMAR,,,,KRIPA DEVI,,,,15200,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "864,864,KHUSHI CHAHAL,,10 th,VENUS,kuldeepchahal@gmail.com,9350241959,,,Female,2011-03-29,GEN,,,,,,50,153,Shivalik,63,52,,NIMAR,,KULDEEP KUMAR,,,,REETU KUMARI,,,,16000,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261001,261001,MUKUL,,10 th,MARS,,8930533281,,,Male,2011-03-18,GEN,,,,,,58,157,Shivalik,72,61,,SHISHWALA,,ANTRAM,,,,POOJA,,,,17825,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261002,261002,DEEPIT,,10 th,MARS,,9813899524,,,Male,2011-06-22,GEN,,,,,,55,164,Arawali,84,76,,BERLA,,SURESH KUMAR,,,,ANITA,,,,22400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261003,261003,ANNU,,10 th,MARS,,8053293700,,,Female,2010-11-25,GEN,,,,,,39,154,Nilgiri,,,,BERLA,,SATYAWAN,,,,BABITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261004,261004,LAKSHYA,,10 th,MARS,,9812418577,,,Female,2010-11-19,GEN,,,,,,40,157,Arawali,,,,CHANDWAS,,KULDEEP,,,,SUMAN,,,,0,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261005,261005,PRINCE,,10 th,MARS,,9812922450,,,Male,2011-06-10,GEN,,,,,,72,175,Himalaya,50,37,,KADMA,,NARENDER,,,,LAKSHMI,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261006,261006,BHUPESH,,10 th,MARS,,8930042050,,,Male,2011-09-07,GEN,,,,,,67,176,Himalaya,31,18,,DAGROLI,,SOMBIR,,,,MINAKSHI,,,,18950,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261007,261007,HIMANSHU,,10 th,MARS,,8683957795,,,Male,2011-10-28,GEN,,,,,,55,160,Shivalik,72,61,,SHISHWALA,,MAAN SINGH,,,,SONAM,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261008,261008,HARSHIT,,10 th,MARS,,8527046577,,,Male,2010-06-12,GEN,,,,,,47,165,Arawali,38,25,,GOPALWAS,,PRADEEP,,,,MEENA,,,,25650,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261010,261010,SAKSHI,,10 th,MARS,,9306903936,,,Female,2011-01-30,GEN,,,,,,60,158,Arawali,49,36,,BADRAI,,ANIL,,,,MANJU,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261011,261011,DEEPANSHU,,10 th,MARS,,7056927484,,,Male,2011-02-07,GEN,,,,,,50,165,Nilgiri,,,,RAMBASS,,DHARMBIR,,,,MONIKA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261012,261012,AMAN,,10 th,MARS,,9991044145,,,Male,2011-08-18,GEN,,,,,,62,173,Himalaya,17,9,,BERLA,,SATISH,,,,GEETA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261013,261013,RAJNISH,,10 th,MARS,,9813875947,,,Male,2010-09-12,STSC,,,,,,51,165,Nilgiri,33,11,,BERLA,,KRISHAN KUMAR,,,,KAMLESH,,,,13450,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261014,261014,JESHIKA,,10 th,MARS,dharmenderturner@gmail.com,9812793322,,,Female,2011-10-29,GEN,,,,,,37,159,Arawali,,,,BALALI,,DHARMENDER KUMAR,,,,SHARMILA,,,,17400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261015,261015,CHIRAG,,10 th,MARS,,9813178902,,,Male,2011-08-17,GEN,,,,,,71,155,Himalaya,45,32,,JEWALI,,SANJAY,,,,KAVITA,,,,16700,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261016,261016,SAKSHI,,10 th,MARS,,8930516428,,,Female,2012-06-26,GEN,,,,,,58,159,Himalaya,69,58,,RUDROL,,SANDEEP,,,,KAVITA,,,,15900,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "261017,261017,ANSHUL,,10 th,MARS,drsberla5@gmail.com,9728154504,,,Male,2012-03-29,STSC,,,,,,46,169,Himalaya,,,,BERLA,,SOMBIR,,,,MANISHA,,,,23400,,,,,No,No,No,No,No,No,No,Non-RTE,",
  "271009,271009,SANDHYA KUMARI,,10 th,MARS,parveen9822881008@gmail.com,9812881008,,,Female,2012-08-16,GEN,,,,,,47,163,Himalaya,,,,RAMBASS,,PARVEEN KUMAR,,,,SAROJ BALA,,,,23400,,,,,No,No,No,No,No,No,No,Non-RTE,",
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
    if (/^00\d{2}-/.test(admissionDate)) {
      admissionDate = "20" + admissionDate.slice(2);
    }

    let category = (rowObj["Category"] || rowObj["Caste"] || "General").trim();
    if (category === "GEN") category = "General";
    else if (category === "STSC" || category === "SC") category = "SC";
    else if (category === "BC-A" || category === "BC-B" || category === "BC- B" || category === "OBC") category = "OBC";

    const address = (rowObj["Address"] || "").trim();
    let email = (rowObj["Email"] || rowObj["Father Email"] || "").toLowerCase().trim();
    email = email
      .replace(/@gmai\.com$/, "@gmail.com")
      .replace(/@gamil\.com$/, "@gmail.com")
      .replace(/@gmail\.cm$/, "@gmail.com");

    const student = {
      admissionNo: admNo,
      rollNo,
      name: fullName,
      className: "10",
      section,
      house,
      gender: rowObj["Gender"] || "",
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

  console.log(`Validated ${parsedStudents.length} students for Class 10 (Mars & Venus).`);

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

  const marsCount = await Student.countDocuments({ className: "10", section: "Mars", active: true });
  const venusCount = await Student.countDocuments({ className: "10", section: "Venus", active: true });
  const totalClass10 = await Student.countDocuments({ className: "10", active: true });
  const grandTotal = await Student.countDocuments({ active: true });

  console.log(`Class 10 Mars active: ${marsCount}, Venus active: ${venusCount}, Total Class 10 active: ${totalClass10}, Grand Total active: ${grandTotal}`);

  await Audit.create({
    action: "import-class10-students",
    target: "Class 10 (Mars & Venus)",
    details: `Imported ${parsedStudents.length} students into Class 10 (Mars: ${marsCount}, Venus: ${venusCount}, inserted: ${insertedCount}, updated: ${updatedCount})`,
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Class 10 Students");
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
  await wb.xlsx.writeFile(path.join(exportDir, "Class_10_Mars_Venus_Students.xlsx"));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
