// New federal deductions for tax years 2025–2028 (Schedule 1-A, Form 1040).
// Rules checked against IRS fact sheets FS-2025-03 and FS-2026-04:
// https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors
// https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form

const FILING = { id: "fs", label: "Filing status", type: "select", value: "1", options: [["1", "Single, head of household"], ["2", "Married filing jointly"]] };
const BRACKET = (value) => ({ id: "br", label: "Your federal tax bracket", type: "select", value, options: [["10", "10%"], ["12", "12%"], ["22", "22%"], ["24", "24%"], ["32", "32%"], ["35", "35%"], ["37", "37%"]] });
const MAGI = (value) => ({ id: "magi", label: "Modified adjusted gross income (MAGI)", unit: "$/yr", value, step: 1000 });
const TAX_NOTE = "Estimates for tax years 2025 to 2028 based on IRS guidance. Not tax advice: your tax software or preparer makes the final calculation on Schedule 1-A.";

const VIN_WIDGET = `<section class="panel vin" aria-labelledby="vin-h">
  <h2 id="vin-h">Check where your car was assembled</h2>
  <p>Type the 17-character VIN from your loan papers, registration or the driver-side windshield. We look up the plant of manufacture in the free NHTSA vehicle database.</p>
  <div class="vin-row"><div class="field"><label for="vin">VIN</label><input id="vin" type="text" maxlength="17" autocomplete="off" spellcheck="false" placeholder="17 letters and numbers"></div>
  <button type="button" class="btn" id="vin-go">Check VIN</button></div>
  <div id="vin-out" aria-live="polite"></div>
</section>
<script>(function(){
  const inp=document.getElementById("vin"),out=document.getElementById("vin-out");
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const link=vin=>'<p><a href="https://vpic.nhtsa.dot.gov/decoder/Decoder?VIN='+vin+'" target="_blank" rel="noopener">Open this VIN in the official NHTSA decoder</a></p>';
  async function check(){
    const vin=inp.value.trim().toUpperCase();
    if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)){out.innerHTML="<p>A VIN has exactly 17 letters and numbers, and never uses I, O or Q.</p>";return;}
    out.innerHTML="<p>Checking…</p>";
    try{
      const r=await fetch("https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/"+vin+"?format=json");
      const d=(await r.json()).Results[0];
      const car=[d.ModelYear,d.Make,d.Model].filter(Boolean).join(" ");
      const where=[d.PlantCity,d.PlantState,d.PlantCountry].filter(Boolean).join(", ");
      const us=/UNITED STATES/i.test(d.PlantCountry||"");
      let verdict,extra;
      if(!d.PlantCountry){verdict="No plant listed for this VIN";extra="Check the \\"Final assembly point\\" line on the window sticker, or ask the dealer.";}
      else if(us){verdict="Assembled in the United States";extra="This vehicle meets the final-assembly rule. It also has to be new (not used), for personal use, and bought with a loan taken out after December 31, 2024.";}
      else{verdict="Assembled outside the United States";extra="Interest on a loan for this vehicle does not qualify for the deduction.";}
      out.innerHTML='<p class="verdict">'+esc(verdict)+"</p>"+(car?"<p>Vehicle: "+esc(car)+"</p>":"")+(where?"<p>Plant: "+esc(where)+"</p>":"")+"<p>"+esc(extra)+"</p>"+link(vin);
    }catch(e){
      const hint="145".includes(vin[0])?"A VIN starting with 1, 4 or 5 usually means a vehicle built in the United States, but the plant decides.":"A VIN starting with "+vin[0]+" usually means a vehicle built outside the United States, but the plant decides.";
      out.innerHTML="<p>We couldn't reach the NHTSA database right now.</p><p>"+esc(hint)+"</p>"+link(vin);
    }
  }
  document.getElementById("vin-go").addEventListener("click",check);
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();check();}});
})();</script>`;

export const TAX_GROUP = ["tax", "New tax deductions 2025–2028"];

export const TAX_CALCS = [
  {
    slug: "car-loan-interest-deduction-calculator", short: "Does your car qualify? VIN check and deduction", group: "tax",
    name: "Car loan interest deduction calculator",
    title: "Car Loan Interest Deduction Calculator + VIN Check (Made in USA)",
    desc: "Is your car loan interest deductible for 2025 to 2028? Check where your car was assembled by VIN, then estimate your deduction and tax savings.",
    note: TAX_NOTE,
    extra: VIN_WIDGET,
    inputs: [
      { id: "int", label: "Interest paid on the car loan this year", unit: "$", value: 1800, step: 50 },
      MAGI(85000),
      FILING,
      { id: "q", label: "Does the vehicle qualify?", type: "select", value: "1", options: [["1", "Yes: new, built in the US"], ["0", "No: used, leased or imported"]] },
      BRACKET("22")
    ],
    compute: `const th=v.fs==2?200000:100000;const over=Math.max(0,v.magi-th);
      const capped=Math.min(v.int,10000);const red=200*Math.ceil(over/1000-1e-9);const ded=v.q==1?Math.max(0,capped-red):0;
      const status=v.q!=1?"Vehicle doesn't qualify":(capped===0?"No interest entered":(ded===0?"Phased out by income":(red>0?"Partly phased out":"Full amount deductible")));
      return [{label:"Your deduction",value:"$"+fmt(ded,0),main:true},{label:"Estimated tax saved",value:"$"+fmt(ded*v.br/100,0)},{label:"Interest counted (max $10,000)",value:"$"+fmt(capped,0)},{label:"Income phase-out reduction",value:"$"+fmt(red,0)},{label:"Status",value:status}];`,
    body: [
      "For tax years 2025 through 2028 you can deduct up to $10,000 a year of interest on a loan used to buy a new car, SUV, minivan, van, pickup or motorcycle for personal use. The vehicle must have its final assembly in the United States and weigh under 14,000 pounds. The loan must be taken out after December 31, 2024 and secured by a lien on the vehicle. Used vehicles, leases and business vehicles don't qualify.",
      "Your deduction, after the $10,000 cap, shrinks by $200 for each $1,000 (or part of $1,000) of modified adjusted gross income above $100,000, or $200,000 if you file jointly. The cut comes off the interest you actually paid, so $1,800 of interest is fully phased out once single MAGI passes $108,000, and even the full $10,000 is gone above $150,000. You don't need to itemize: it's claimed on the new Schedule 1-A, and you must report the vehicle's VIN on your return.",
      "To check final assembly, look at the \"Final assembly point\" on the window sticker or decode the VIN, which shows the plant of manufacture. The same model can be built in different countries depending on trim and year, so check your own vehicle rather than the model in general. A deduction lowers taxable income, so the tax you save is roughly the deduction times your tax bracket."
    ],
    faqs: [
      ["Does a used car qualify for the car loan interest deduction?", "No. The original use of the vehicle has to start with you, so only new vehicles qualify."],
      ["Do I need to itemize to deduct car loan interest?", "No. It's available whether you take the standard deduction or itemize, and it's claimed on Schedule 1-A."],
      ["Does a refinanced car loan still qualify?", "Generally yes, if the original loan qualified. The IRS says refinanced qualifying loans generally remain eligible."]
    ]
  },
  {
    slug: "no-tax-on-tips-calculator", short: "Tip deduction up to $25,000 and your tax savings", group: "tax",
    name: "No tax on tips calculator",
    title: "No Tax on Tips Calculator: Your Tip Deduction and Tax Savings",
    desc: "Estimate how much of your tip income you can deduct under the new rule for 2025 to 2028, up to $25,000, and how much federal income tax it saves you.",
    note: TAX_NOTE,
    inputs: [
      { id: "tips", label: "Qualified tips received this year (cash and card)", unit: "$", value: 18000, step: 500 },
      MAGI(48000),
      FILING,
      BRACKET("12")
    ],
    compute: `const th=v.fs==2?300000:150000;const red=100*Math.floor(Math.max(0,v.magi-th)/1000);
      const ded=Math.max(0,Math.min(v.tips,25000)-red);
      return [{label:"Your tip deduction",value:"$"+fmt(ded,0),main:true},{label:"Estimated federal income tax saved",value:"$"+fmt(ded*v.br/100,0)},{label:"Income phase-out reduction",value:"$"+fmt(red,0)},{label:"Tips still taxed",value:"$"+fmt(Math.max(0,v.tips-ded),0)}];`,
    body: [
      "For tax years 2025 through 2028, workers in jobs that customarily receive tips can deduct up to $25,000 of qualified tips per return. Qualified tips are voluntary cash or card tips, reported on your W-2, a 1099 or Form 4137. The occupation has to be on the IRS list of jobs that customarily received tips on or before December 31, 2024.",
      "Your deduction, after the $25,000 cap, drops by $100 for each full $1,000 of modified adjusted gross income above $150,000, or $300,000 for married couples filing jointly. The cut comes off the tips you can actually deduct, so $18,000 of tips is fully phased out once single MAGI reaches $330,000. Married couples must file jointly to claim it, and the person who earned the tips needs a Social Security number valid for work.",
      "The deduction only lowers federal income tax. Social Security and Medicare taxes are still withheld from tips, and state income tax depends on your state. You don't need to itemize: the deduction goes on Schedule 1-A."
    ],
    faqs: [
      ["Is there really no tax on tips?", "Not entirely. Up to $25,000 of tips can be deducted from federal income tax, but Social Security and Medicare taxes still apply."],
      ["Do I need to itemize to claim the tip deduction?", "No. It's available with the standard deduction and is claimed on Schedule 1-A."],
      ["Can self-employed workers claim no tax on tips?", "Yes, if the tips come from a qualifying occupation, but the deduction can't exceed the net income of that business, and some service businesses are excluded."]
    ]
  },
  {
    slug: "no-tax-on-overtime-calculator", short: "Which part of overtime pay is deductible", group: "tax",
    name: "No tax on overtime calculator",
    title: "No Tax on Overtime Calculator: How Much Overtime Is Deductible",
    desc: "Work out the deductible part of your overtime pay for 2025 to 2028: only the extra half of time-and-a-half counts, up to $12,500 ($25,000 joint).",
    note: TAX_NOTE,
    inputs: [
      { id: "rate", label: "Regular hourly rate", unit: "$/h", value: 24, step: 0.5 },
      { id: "oth", label: "Overtime hours in a typical week", unit: "h", value: 6, step: 1 },
      { id: "wk", label: "Weeks a year with overtime", unit: "weeks", value: 40, step: 1 },
      MAGI(62000),
      FILING,
      BRACKET("12")
    ],
    compute: `const hrs=v.oth*v.wk;const prem=0.5*v.rate*hrs;const th=v.fs==2?300000:150000;
      const red=100*Math.floor(Math.max(0,v.magi-th)/1000);const ded=Math.max(0,Math.min(prem,v.fs==2?25000:12500)-red);
      return [{label:"Your overtime deduction",value:"$"+fmt(ded,0),main:true},{label:"Estimated federal income tax saved",value:"$"+fmt(ded*v.br/100,0)},{label:"Total overtime pay (1.5×)",value:"$"+fmt(1.5*v.rate*hrs,0)},{label:"Deductible \\"half\\" premium",value:"$"+fmt(prem,0)},{label:"Income phase-out reduction",value:"$"+fmt(red,0)}];`,
    body: [
      "For tax years 2025 through 2028, you can deduct qualified overtime pay: the part of overtime required by the Fair Labor Standards Act that is above your regular rate. If you earn time-and-a-half, only the extra half counts. At $24 an hour, each overtime hour pays $36, and $12 of it is deductible.",
      "The maximum deduction is $12,500 a year, or $25,000 for married couples filing jointly. Your deduction, after that cap, drops by $100 for each full $1,000 of modified adjusted gross income above $150,000, or $300,000 for joint filers. Married couples must file jointly, and the worker needs a Social Security number valid for work.",
      "Overtime that your employer pays voluntarily or under a union contract, beyond what the FLSA requires, generally doesn't count. Exempt salaried employees usually aren't owed FLSA overtime, so they usually can't claim it. The deduction lowers federal income tax only; Social Security and Medicare still apply."
    ],
    faqs: [
      ["Is all my overtime pay tax-free?", "No. Only the premium above your regular rate counts, which is the half in time-and-a-half, up to $12,500 a year ($25,000 joint)."],
      ["Do I need to itemize to deduct overtime?", "No. It's claimed on Schedule 1-A whether you itemize or take the standard deduction."],
      ["Where do I find my qualified overtime amount?", "It should be reported on your W-2 or another statement from your employer. If not, you can work it out from your pay stubs."]
    ]
  },
  {
    slug: "senior-deduction-calculator", short: "The extra $6,000 deduction for people 65 and older", group: "tax",
    name: "Senior deduction calculator",
    title: "Senior Deduction Calculator: The New $6,000 Deduction for 65+",
    desc: "Estimate the new deduction of up to $6,000 per person aged 65 or older for 2025 to 2028, including the income phase-out, and how much tax it saves.",
    note: TAX_NOTE,
    inputs: [
      FILING,
      { id: "n", label: "People on the return aged 65 or older", type: "select", value: "1", options: [["1", "One"], ["2", "Two (both spouses, joint return)"]] },
      MAGI(60000),
      BRACKET("12")
    ],
    compute: `const th=v.fs==2?150000:75000;const each=Math.max(0,6000-0.06*Math.max(0,v.magi-th));
      const people=v.fs==2?v.n:1;const ded=each*people;
      return [{label:"Your senior deduction",value:"$"+fmt(ded,0),main:true},{label:"Estimated tax saved",value:"$"+fmt(ded*v.br/100,0)},{label:"Per person after the phase-out",value:"$"+fmt(each,0)},{label:"People counted",value:String(people)}];`,
    body: [
      "For tax years 2025 through 2028, each person aged 65 or older by the end of the year can deduct an extra $6,000, or $12,000 for a married couple when both qualify. It comes on top of the additional standard deduction that seniors already get, and you can claim it whether you itemize or not.",
      "The deduction is reduced by 6% of modified adjusted gross income above $75,000, or $150,000 for joint filers. A single 70-year-old with $80,000 of income loses $300 and keeps $5,700. On a joint return where both spouses qualify, each spouse's $6,000 is reduced by that same amount, so a couple at $160,000 keeps $5,400 each. Each qualifying person needs a valid Social Security number on the return, and married couples must file jointly.",
      "It's claimed on Schedule 1-A. The deduction lowers taxable income, so the tax saved is roughly the deduction times your bracket. Many retirees with low taxable income may already pay little federal tax, so the saving can be smaller."
    ],
    faqs: [
      ["Who qualifies for the $6,000 senior deduction?", "Anyone who is 65 or older by the last day of the tax year and has a valid Social Security number, for tax years 2025 to 2028."],
      ["Is the senior deduction the same as no tax on Social Security?", "No. Social Security benefits can still be taxable. This is a separate deduction that lowers taxable income."],
      ["Can married couples filing separately claim it?", "No. Married couples must file jointly to claim the senior deduction."]
    ]
  }
];
