const CONFIG = {
  SHEET_NAME: 'دیتای اینستاگرام',
  HEADER_ROW: 1,
  FIRST_DATA_ROW: 2,

  REQUIRED_FIELDS: [
    'آیدی اینستا',
    'نام و نام خانوادگی',
    'شغل',
   'شماره تماس',
   'تعداد پرسنل',
    'شهر',
    'چالش'
  ],

  MISSING_COLOR: '#f4cccc'
};


/**
 * وقتی کاربر چیزی را تغییر می‌دهد
 */
/**
 * وقتی کاربر چیزی را تغییر می‌دهد
 */
/**
 * همایش آذرماه
 * وقتی کاربر چیزی را تغییر می‌دهد
 */
function onEdit(e) {

  if (
    !e ||
    !e.range
  ) {
    return;
  }


  const sheet =
    e.range.getSheet();


  if (
    sheet.getName() !==
    CONFIG.SHEET_NAME
  ) {
    return;
  }


  const headerMap =
    getHeaderMap_(sheet);


  const startRow =
    Math.max(
      e.range.getRow(),
      CONFIG.FIRST_DATA_ROW
    );


  const endRow =
    Math.max(
      startRow,
      e.range.getLastRow()
    );


  // =====================================================
  // تمام ردیف‌هایی که در Edit درگیر بوده‌اند
  // =====================================================

  for (
    let row = startRow;
    row <= endRow;
    row++
  ) {

    // ===================================================
    // 1) آیا واقعاً اطلاعات لید در این ردیف وجود دارد؟
    //
    // زمان ورود عمداً در این بررسی حساب نمی‌شود.
    // ===================================================

    const hasLeadData =
      rowHasLeadData_(
        sheet,
        row,
        headerMap
      );


    // ===================================================
    // 2) اگر ردیف کاملاً خالی شده
    // ===================================================

    if (!hasLeadData) {

      clearEntryTime_(
        sheet,
        row,
        headerMap
      );


      clearEmptyRowValidation_(
        sheet,
        row,
        headerMap
      );


      continue;
    }


    // ===================================================
    // 3) اگر ردیف داده دارد، زمان ورود را بساز
    // ===================================================

    ensureEntryTime_(
      sheet,
      row,
      headerMap
    );


    // ===================================================
    // 4) Validation فقط روی ردیف دارای اطلاعات
    // ===================================================

    updateRowValidation_(
      sheet,
      row,
      headerMap
    );
  }


  // =====================================================
  // 5) بررسی ردیف قبلی
  //
  // فقط برای اولین ردیف Edit شده
  // =====================================================

  if (
    startRow ===
    CONFIG.FIRST_DATA_ROW
  ) {
    return;
  }


  const previousRow =
    startRow - 1;


  // ردیف قبلی واقعاً داده‌ای ندارد
  if (
    !rowHasLeadData_(
      sheet,
      previousRow,
      headerMap
    )
  ) {

    clearEntryTime_(
      sheet,
      previousRow,
      headerMap
    );


    clearEmptyRowValidation_(
      sheet,
      previousRow,
      headerMap
    );


    return;
  }


  const validation =
    getMissingRequiredFields_(
      sheet,
      previousRow,
      headerMap
    );


  // ردیف قبلی کامل است
  if (
    validation.length === 0
  ) {
    return;
  }


  // =====================================================
  // دیگر هیچ اطلاعاتی پاک نمی‌شود.
  // فقط ردیف ناقص Highlight می‌شود.
  // =====================================================

  updateRowValidation_(
    sheet,
    previousRow,
    headerMap
  );


  const names =
    validation
      .map(
        item => item.name
      )
      .join('، ');


  SpreadsheetApp
    .getActiveSpreadsheet()
    .toast(
      `ردیف ${previousRow} ناقص است: ${names}`,
      'اطلاعات ناقص',
      5
    );
}



// =========================================================
// آیا ردیف، اطلاعات واقعی لید دارد؟
//
// «زمان ورود» عمداً جزو این بررسی نیست.
// ستون‌های تماس/نتیجه هم ملاک ایجاد لید نیستند.
// =========================================================

function rowHasLeadData_(
  sheet,
  row,
  headerMap
) {

  const leadFields = [

    'آیدی اینستا',

    'نام و نام خانوادگی',

    'شماره تماس',

    'شغل',

    'تعداد پرسنل',

    'شهر',

    'چالش',

    'توضیحات',

    'عکس'
  ];


  for (
    const fieldName
    of leadFields
  ) {

    const column =
      headerMap[
        normalizeText_(
          fieldName
        )
      ];


    if (!column) {
      continue;
    }


    const value =
      sheet
        .getRange(
          row,
          column
        )
        .getDisplayValue();


    if (
      normalizeText_(
        value
      ) !== ''
    ) {

      return true;
    }
  }


  return false;
}



// =========================================================
// ساخت زمان ورود فقط وقتی ردیف واقعاً داده دارد
// =========================================================

function ensureEntryTime_(
  sheet,
  row,
  headerMap
) {

  const entryTimeColumn =
    headerMap[
      normalizeText_(
        'زمان ورود'
      )
    ];


  if (!entryTimeColumn) {
    return;
  }


  const cell =
    sheet.getRange(
      row,
      entryTimeColumn
    );


  const currentValue =
    cell.getValue();


  if (
    currentValue instanceof Date &&
    !isNaN(
      currentValue.getTime()
    )
  ) {

    return;
  }


  cell
    .setValue(
      new Date()
    )
    .setNumberFormat(
      'yyyy/MM/dd HH:mm:ss'
    );
}



// =========================================================
// وقتی ردیف کاملاً خالی شد، زمان ورود هم پاک شود
// =========================================================

function clearEntryTime_(
  sheet,
  row,
  headerMap
) {

  const entryTimeColumn =
    headerMap[
      normalizeText_(
        'زمان ورود'
      )
    ];


  if (!entryTimeColumn) {
    return;
  }


  sheet
    .getRange(
      row,
      entryTimeColumn
    )
    .clearContent();
}






/**
 * فقط هنگام جابه‌جایی بین سلول‌ها
 *
 * مهم:
 * این تابع هیچ سلولی را قرمز نمی‌کند.
 */
function onSelectionChange(e) {
  if (!e || !e.range) return;

  const sheet = e.range.getSheet();

  if (sheet.getName() !== CONFIG.SHEET_NAME) return;

  const row = e.range.getRow();

  if (row <= CONFIG.FIRST_DATA_ROW) return;

  const previousRow = row - 1;


  // اگر قبلی کاملاً خالی است، کاری نکن
  if (!rowHasAnyData_(sheet, previousRow)) {
    return;
  }


  const headerMap = getHeaderMap_(sheet);

  const validation =
    getMissingRequiredFields_(
      sheet,
      previousRow,
      headerMap
    );


  if (validation.length === 0) {
    return;
  }


  // فقط پیام و انتقال
  // هیچ رنگی اینجا تغییر نمی‌کند

  SpreadsheetApp
    .getActiveSpreadsheet()
    .toast(
      `ردیف ${previousRow} هنوز کامل نشده: ${
        validation.map(x => x.name).join('، ')
      }`,
      'اطلاعات ناقص',
      4
    );

  sheet.setActiveRange(
    sheet.getRange(
      previousRow,
      validation[0].column
    )
  );
}


/**
 * فقط ردیفی که واقعاً شروع به پر شدن کرده
 * رنگ‌آمیزی می‌شود.
 */
// =========================================================
// VALIDATE ONE DATA ROW
//
// رفتار درست:
// 1) اول رنگ قبلی تمام فیلدهای ورودی پاک می‌شود.
// 2) اگر ردیف کاملاً خالی است، همان‌جا تمام می‌شود.
// 3) فقط فیلدهای اجباریِ واقعاً خالی قرمز می‌شوند.
// 4) سلولی که پر شده، حتی اگر قبلاً قرمز بوده، سفید می‌شود.
// =========================================================

function updateRowValidation_(
  sheet,
  row,
  headerMap
) {

  // =====================================================
  // فیلدهای اطلاعات اصلی همایش آذرماه
  // =====================================================

  const leadFields = [

    'آیدی اینستا',

    'نام و نام خانوادگی',

    'شماره تماس',

    'شغل',

    'تعداد پرسنل',

    'شهر',

    'چالش',

    'توضیحات',

    'عکس'
  ];


  // =====================================================
  // 1) اول رنگ قبلی همه فیلدهای اصلی Reset شود
  // =====================================================

  for (
    const fieldName
    of leadFields
  ) {

    const column =
      headerMap[
        normalizeText_(
          fieldName
        )
      ];


    if (!column) {
      continue;
    }


    sheet
      .getRange(
        row,
        column
      )
      .setBackground(
        '#ffffff'
      );
  }


  // =====================================================
  // 2) اگر ردیف هیچ اطلاعات واقعی ندارد
  // هیچ چیزی قرمز نشود
  // =====================================================

  if (
    !rowHasLeadData_(
      sheet,
      row,
      headerMap
    )
  ) {

    return;
  }


  // =====================================================
  // 3) فیلدهای اجباریِ خالی را پیدا کن
  // =====================================================

  const missing =
    getMissingRequiredFields_(
      sheet,
      row,
      headerMap
    );


  // =====================================================
  // 4) فقط موارد ناقص قرمز شوند
  // =====================================================

  for (
    const item
    of missing
  ) {

    if (
      !item ||
      !item.column
    ) {
      continue;
    }


    sheet
      .getRange(
        row,
        item.column
      )
      .setBackground(
        '#f4cccc'
      );
  }
}



// =========================================================
// EMPTY ROW COLOR CLEANUP
//
// اگر ردیف خالی شد:
// همه رنگ‌های خطای قبلی پاک شوند.
// Dropdown / Data Validation دست نمی‌خورند.
// =========================================================

function clearEmptyRowValidation_(
  sheet,
  row,
  headerMap
) {

  const leadFields = [

    'آیدی اینستا',

    'نام و نام خانوادگی',

    'شماره تماس',

    'شغل',

    'تعداد پرسنل',

    'شهر',

    'چالش',

    'توضیحات',

    'عکس'
  ];


  for (
    const fieldName
    of leadFields
  ) {

    const column =
      headerMap[
        normalizeText_(
          fieldName
        )
      ];


    if (!column) {
      continue;
    }


    sheet
      .getRange(
        row,
        column
      )
      .setBackground(
        '#ffffff'
      );
  }
}


/**
 * لیست فیلدهای اجباری خالی
 */
function getMissingRequiredFields_(
  sheet,
  row,
  headerMap
) {

  const missing = [];

  for (const field of CONFIG.REQUIRED_FIELDS) {

    const column =
      headerMap[normalizeText_(field)];

    if (!column) {

      throw new Error(
        `ستون «${field}» پیدا نشد.`
      );
    }


    const value =
      normalizeText_(
        sheet
          .getRange(row, column)
          .getDisplayValue()
      );


    if (value === '') {

      missing.push({
        name: field,
        column: column
      });
    }
  }

  return missing;
}


/**
 * آیا در این ردیف چیزی وارد شده؟
 */
function rowHasAnyData_(sheet, row) {

  const lastColumn =
    sheet.getLastColumn();

  const values =
    sheet
      .getRange(
        row,
        1,
        1,
        lastColumn
      )
      .getDisplayValues()[0];


  return values.some(value =>
    normalizeText_(value) !== ''
  );
}





/**
 * حذف رنگ هشدار از فیلدهای اجباری
 */
function clearRequiredColors_(
  sheet,
  row,
  headerMap
) {

  for (const field of CONFIG.REQUIRED_FIELDS) {

    const column =
      headerMap[normalizeText_(field)];

    if (!column) continue;

    sheet
      .getRange(row, column)
      .setBackground(null);
  }
}


/**
 * پیدا کردن ستون‌ها بر اساس نام
 */
function getHeaderMap_(sheet) {

  const lastColumn =
    sheet.getLastColumn();

  const headers =
    sheet
      .getRange(
        CONFIG.HEADER_ROW,
        1,
        1,
        lastColumn
      )
      .getDisplayValues()[0];

  const map = {};

  headers.forEach((header, index) => {

    const name =
      normalizeText_(header);

    if (name) {
      map[name] = index + 1;
    }
  });

  return map;
}


/**
 * نرمال‌سازی متن فارسی
 */
function normalizeText_(value) {

  if (
    value === null ||
    value === undefined
  ) {
    return '';
  }

  return String(value)
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ');
}


/**
 * فقط یک بار برای پاک کردن رنگ‌های اشتباه قبلی اجرا کن
 */
function resetValidationColors() {

  const spreadsheet =
    SpreadsheetApp.getActiveSpreadsheet();

  const sheet =
    spreadsheet.getSheetByName(
      CONFIG.SHEET_NAME
    );

  if (!sheet) return;

  const headerMap =
    getHeaderMap_(sheet);

  const lastRow =
    Math.max(
      sheet.getLastRow(),
      CONFIG.FIRST_DATA_ROW
    );


  for (
    let row = CONFIG.FIRST_DATA_ROW;
    row <= lastRow;
    row++
  ) {

    clearRequiredColors_(
      sheet,
      row,
      headerMap
    );
  }
}


function sendToRegistration() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const SOURCE_SHEET = 'دیتای اینستاگرام';
  const TARGET_SHEET = 'ثبت نام همایش';

  const HEADER_ROW = 1;
  const FIRST_DATA_ROW = 2;

  // =====================================================
  // فیلدهایی که از مبدا به مقصد منتقل می‌شوند
  // =====================================================

  const FIELD_MAPPING = {
    'نام و نام خانوادگی': 'نام و نام خانوادگی',
    'شماره تماس': 'شماره تماس',
    'شغل': 'شغل',
    'شهر': 'شهر',
    'تعداد پرسنل': 'تعداد پرسنل'
  };

  // =====================================================
  // ارتباط تماس‌گیرنده با نتیجه همان تماس
  // =====================================================

  const CALL_RESULTS = [
    {
      caller: 'تماس گیرنده اول',
      result: 'نتیجه اول'
    },
    {
      caller: 'تماس گیرنده دوم',
      result: 'نتیجه دوم'
    },
    {
      caller: 'تماس گیرنده سوم',
      result: 'نتیجه سوم'
    },
    {
      caller: 'تماس گیرنده چهارم',
      result: 'نتیجه چهارم'
    },
    {
      caller: 'تماس گیرنده پنجم',
      result: 'نتیجه پنجم'
    }
  ];

  // =====================================================
  // دریافت شیت‌ها
  // =====================================================

  const sourceSheet =
    ss.getSheetByName(SOURCE_SHEET);

  const targetSheet =
    ss.getSheetByName(TARGET_SHEET);

  if (!sourceSheet || !targetSheet) {

    ss.toast(
      'شیت مبدا یا مقصد پیدا نشد.',
      'خطا',
      5
    );

    return;
  }

  // =====================================================
  // باید روی شیت مبدا باشیم
  // =====================================================

  if (
    ss.getActiveSheet().getName()
    !== SOURCE_SHEET
  ) {

    ss.toast(
      `ابتدا در شیت «${SOURCE_SHEET}» ردیف‌ها را انتخاب کنید.`,
      'انتخاب نامعتبر',
      5
    );

    return;
  }

  // =====================================================
  // دریافت ردیف‌های انتخاب‌شده
  // =====================================================

  const rangeList =
    sourceSheet.getActiveRangeList();

  if (!rangeList) {

    ss.toast(
      'هیچ ردیفی انتخاب نشده است.',
      'انتخاب نامعتبر',
      5
    );

    return;
  }

  const ranges =
    rangeList.getRanges();

  const selectedRowsSet =
    new Set();

  for (const range of ranges) {

    const startRow =
      range.getRow();

    const rowCount =
      range.getNumRows();

    for (
      let i = 0;
      i < rowCount;
      i++
    ) {

      const row =
        startRow + i;

      if (
        row >= FIRST_DATA_ROW
      ) {

        selectedRowsSet.add(
          row
        );
      }
    }
  }

  const selectedRows =
    Array.from(
      selectedRowsSet
    ).sort(
      (a, b) => a - b
    );

  if (
    selectedRows.length === 0
  ) {

    ss.toast(
      'هیچ ردیف اطلاعاتی معتبری انتخاب نشده است.',
      'انتخاب نامعتبر',
      5
    );

    return;
  }

  // =====================================================
  // خواندن Headerهای مبدا و مقصد
  // =====================================================

  const sourceHeaders =
    getHeadersByName_(
      sourceSheet,
      HEADER_ROW
    );

  const targetHeaders =
    getHeadersByName_(
      targetSheet,
      HEADER_ROW
    );

  const sourceNameColumn =
    sourceHeaders[
      normalizeText_(
        'نام و نام خانوادگی'
      )
    ];

  const targetNameColumn =
    targetHeaders[
      normalizeText_(
        'نام و نام خانوادگی'
      )
    ];

  const targetSalesColumn =
    targetHeaders[
      normalizeText_(
        'فروش'
      )
    ];

  if (!sourceNameColumn) {

    ss.toast(
      'ستون «نام و نام خانوادگی» در مبدا پیدا نشد.',
      'خطا',
      5
    );

    return;
  }

  if (!targetNameColumn) {

    ss.toast(
      'ستون «نام و نام خانوادگی» در مقصد پیدا نشد.',
      'خطا',
      5
    );

    return;
  }

  if (!targetSalesColumn) {

    ss.toast(
      'ستون «فروش» در مقصد پیدا نشد.',
      'خطا',
      5
    );

    return;
  }

  // =====================================================
  // کنترل ستون‌های تماس‌گیرنده / نتیجه
  // =====================================================

  for (
    const pair
    of CALL_RESULTS
  ) {

    const callerColumn =
      sourceHeaders[
        normalizeText_(
          pair.caller
        )
      ];

    const resultColumn =
      sourceHeaders[
        normalizeText_(
          pair.result
        )
      ];

    if (
      !callerColumn
      ||
      !resultColumn
    ) {

      ss.toast(
        `ستون «${pair.caller}» یا «${pair.result}» پیدا نشد.`,
        'خطا',
        8
      );

      return;
    }
  }

  // =====================================================
  // اولین ردیف خالی مقصد
  // =====================================================

  let targetRow =
    findFirstEmptyRowByColumn_(
      targetSheet,
      targetNameColumn,
      FIRST_DATA_ROW
    );

  let copied = 0;

  const emptyRows = [];
  const emptyNames = [];
  const noRegistration = [];
  const multipleRegistration = [];
  const emptyRegistrationCaller = [];

  // =====================================================
  // پردازش تمام ردیف‌های انتخاب‌شده
  // =====================================================

  for (
    const sourceRow
    of selectedRows
  ) {

    // -----------------------------------------------------
    // ردیف کاملاً خالی
    // -----------------------------------------------------

    if (
      !rowHasAnyData_(
        sourceSheet,
        sourceRow
      )
    ) {

      emptyRows.push(
        sourceRow
      );

      continue;
    }

    // -----------------------------------------------------
    // کنترل نام
    // -----------------------------------------------------

    const nameValue =
      normalizeText_(
        sourceSheet
          .getRange(
            sourceRow,
            sourceNameColumn
          )
          .getDisplayValue()
      );

    if (!nameValue) {

      emptyNames.push(
        sourceRow
      );

      continue;
    }

    // =====================================================
    // پیدا کردن فروشنده واقعی
    //
    // فقط تماس‌گیری که نتیجه متناظرش «ثبت نام شده» است
    // =====================================================

    const registrationMatches = [];

    for (
      const pair
      of CALL_RESULTS
    ) {

      const callerColumn =
        sourceHeaders[
          normalizeText_(
            pair.caller
          )
        ];

      const resultColumn =
        sourceHeaders[
          normalizeText_(
            pair.result
          )
        ];

      const resultValue =
        normalizeStatus_(
          sourceSheet
            .getRange(
              sourceRow,
              resultColumn
            )
            .getDisplayValue()
        );

      if (
        resultValue ===
        'ثبت نام شده'
      ) {

        const callerValue =
          normalizeText_(
            sourceSheet
              .getRange(
                sourceRow,
                callerColumn
              )
              .getDisplayValue()
          );

        registrationMatches.push({
          callerValue: callerValue,
          callerField: pair.caller,
          resultField: pair.result
        });
      }
    }

    // =====================================================
    // تعیین مقدار ستون فروش
    // =====================================================

    let salesPerson = '';

    // دقیقاً یک ثبت نام شده
    if (
      registrationMatches.length === 1
    ) {

      salesPerson =
        registrationMatches[0]
          .callerValue || '';

      if (!salesPerson) {

        emptyRegistrationCaller.push(
          sourceRow
        );
      }
    }

    // هیچ ثبت نام شده‌ای وجود ندارد
    else if (
      registrationMatches.length === 0
    ) {

      noRegistration.push(
        sourceRow
      );

      salesPerson = '';
    }

    // بیش از یک ثبت نام شده
    else {

      multipleRegistration.push(
        sourceRow
      );

      salesPerson = '';
    }

    // =====================================================
    // انتقال فیلدهای اصلی
    // =====================================================

    for (
      const [
        sourceField,
        targetField
      ]
      of Object.entries(
        FIELD_MAPPING
      )
    ) {

      const sourceColumn =
        sourceHeaders[
          normalizeText_(
            sourceField
          )
        ];

      const targetColumn =
        targetHeaders[
          normalizeText_(
            targetField
          )
        ];

      if (
        !sourceColumn
        ||
        !targetColumn
      ) {

        continue;
      }

      const value =
        sourceSheet
          .getRange(
            sourceRow,
            sourceColumn
          )
          .getValue();

      targetSheet
        .getRange(
          targetRow,
          targetColumn
        )
        .setValue(
          value
        );
    }

    // =====================================================
    // فروش
    //
    // فقط در صورتی مقدار دارد که دقیقاً یک نتیجه
    // «ثبت نام شده» پیدا شده باشد
    // =====================================================

    targetSheet
      .getRange(
        targetRow,
        targetSalesColumn
      )
      .setValue(
        salesPerson
      );

    copied++;

    // =====================================================
    // پیدا کردن ردیف خالی بعدی مقصد
    // =====================================================

    targetRow =
      findFirstEmptyRowByColumn_(
        targetSheet,
        targetNameColumn,
        targetRow + 1
      );
  }

  // =====================================================
  // گزارش نهایی
  // =====================================================

  let message =
    `${copied} ردیف با موفقیت منتقل شد.`;

  if (
    noRegistration.length > 0
  ) {

    message +=
      `\nبدون نتیجه «ثبت نام شده» و با فروش خالی: ردیف‌های ${noRegistration.join('، ')}`;
  }

  if (
    multipleRegistration.length > 0
  ) {

    message +=
      `\nبیش از یک «ثبت نام شده» و با فروش خالی: ردیف‌های ${multipleRegistration.join('، ')}`;
  }

  if (
    emptyRegistrationCaller.length > 0
  ) {

    message +=
      `\nنتیجه «ثبت نام شده» دارد ولی تماس گیرنده خالی است: ردیف‌های ${emptyRegistrationCaller.join('، ')}`;
  }

  if (
    emptyNames.length > 0
  ) {

    message +=
      `\nنام خالی و منتقل نشده: ردیف‌های ${emptyNames.join('، ')}`;
  }

  if (
    emptyRows.length > 0
  ) {

    message +=
      `\nردیف کاملاً خالی و منتقل نشده: ${emptyRows.join('، ')}`;
  }

  ss.toast(
    message,
    '✅ انتقال انجام شد',
    10
  );
}


function sendToRegistrationold() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const SOURCE_SHEET = 'دیتای اینستاگرام';
  const TARGET_SHEET = 'ثبت نام همایش';

  const HEADER_ROW = 1;
  const FIRST_DATA_ROW = 2;

  const FIELD_MAPPING = {
    'نام و نام خانوادگی': 'نام و نام خانوادگی',
    'شماره تماس': 'شماره تماس',
    'شغل': 'شغل',
    'شهر': 'شهر',
    'تعداد پرسنل': 'تعداد پرسنل'
  };

  const sourceSheet = ss.getSheetByName(SOURCE_SHEET);
  const targetSheet = ss.getSheetByName(TARGET_SHEET);

  if (!sourceSheet || !targetSheet) {
    ss.toast('شیت مبدا یا مقصد پیدا نشد.', 'خطا', 5);
    return;
  }

  if (ss.getActiveSheet().getName() !== SOURCE_SHEET) {
    ss.toast(
      `ابتدا در شیت «${SOURCE_SHEET}» ردیف‌ها را انتخاب کنید.`,
      'انتخاب نامعتبر',
      5
    );
    return;
  }

  const rangeList = sourceSheet.getActiveRangeList();

  if (!rangeList) {
    ss.toast(
      'هیچ ردیفی انتخاب نشده است.',
      'انتخاب نامعتبر',
      5
    );
    return;
  }

  const ranges = rangeList.getRanges();

  // همه شماره ردیف‌های انتخاب‌شده
  const selectedRowsSet = new Set();

  ranges.forEach(range => {

    const startRow = range.getRow();
    const rowCount = range.getNumRows();

    for (let i = 0; i < rowCount; i++) {

      const row = startRow + i;

      if (row >= FIRST_DATA_ROW) {
        selectedRowsSet.add(row);
      }
    }
  });

  // مرتب‌سازی ردیف‌ها
  const selectedRows =
    Array.from(selectedRowsSet)
      .sort((a, b) => a - b);

  if (selectedRows.length === 0) {
    ss.toast(
      'هیچ ردیف اطلاعاتی معتبری انتخاب نشده است.',
      'انتخاب نامعتبر',
      5
    );
    return;
  }

  const sourceHeaders =
    getHeadersByName_(sourceSheet, HEADER_ROW);

  const targetHeaders =
    getHeadersByName_(targetSheet, HEADER_ROW);

  const targetNameColumn =
    targetHeaders[
      normalizeText_('نام و نام خانوادگی')
    ];

  if (!targetNameColumn) {
    ss.toast(
      'ستون «نام و نام خانوادگی» در مقصد پیدا نشد.',
      'خطا',
      5
    );
    return;
  }

  let targetRow =
    findFirstEmptyRowByColumn_(
      targetSheet,
      targetNameColumn,
      FIRST_DATA_ROW
    );

  let copied = 0;
  const skippedRows = [];

  for (const sourceRow of selectedRows) {

    // ردیف کاملاً خالی
    if (!rowHasAnyData_(sourceSheet, sourceRow)) {
      skippedRows.push(sourceRow);
      continue;
    }

    const sourceNameColumn =
      sourceHeaders[
        normalizeText_('نام و نام خانوادگی')
      ];

    const nameValue =
      sourceNameColumn
        ? normalizeText_(
            sourceSheet
              .getRange(sourceRow, sourceNameColumn)
              .getDisplayValue()
          )
        : '';

    // فعلاً نام را شرط حداقلی گرفتیم
    if (!nameValue) {
      skippedRows.push(sourceRow);
      continue;
    }

    for (const [sourceField, targetField]
         of Object.entries(FIELD_MAPPING)) {

      const sourceColumn =
        sourceHeaders[
          normalizeText_(sourceField)
        ];

      const targetColumn =
        targetHeaders[
          normalizeText_(targetField)
        ];

      if (!sourceColumn || !targetColumn) {
        continue;
      }

      const value =
        sourceSheet
          .getRange(sourceRow, sourceColumn)
          .getValue();

      targetSheet
        .getRange(targetRow, targetColumn)
        .setValue(value);
    }

    copied++;
    targetRow++;
  }

  let message =
    `${copied} ردیف با موفقیت منتقل شد.`;

  if (skippedRows.length > 0) {
    message +=
      ` ردیف‌های ${skippedRows.join('، ')} منتقل نشدند.`;
  }

  ss.toast(
    message,
    '✅ انتقال انجام شد',
    7
  );
}

function sendToRegistrationFilteredData() {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const SOURCE_SHEET = 'دیتای اینستاگرام';
  const TARGET_SHEET = 'ثبت نام همایش';

  const HEADER_ROW = 1;
  const FIRST_DATA_ROW = 2;

  const FIELD_MAPPING = {
    'نام و نام خانوادگی': 'نام و نام خانوادگی',
    'شماره تماس': 'شماره تماس',
    'شغل': 'شغل',
    'شهر': 'شهر',
    'تعداد پرسنل': 'تعداد پرسنل'
  };

  const CALL_RESULTS = [
    {
      caller: 'تماس گیرنده اول',
      result: 'نتیجه اول'
    },
    {
      caller: 'تماس گیرنده دوم',
      result: 'نتیجه دوم'
    },
    {
      caller: 'تماس گیرنده سوم',
      result: 'نتیجه سوم'
    },
    {
      caller: 'تماس گیرنده چهارم',
      result: 'نتیجه چهارم'
    },
    {
      caller: 'تماس گیرنده پنجم',
      result: 'نتیجه پنجم'
    }
  ];

  const sourceSheet = ss.getSheetByName(SOURCE_SHEET);
  const targetSheet = ss.getSheetByName(TARGET_SHEET);

  if (!sourceSheet || !targetSheet) {
    ss.toast(
      'شیت مبدا یا مقصد پیدا نشد.',
      'خطا',
      5
    );
    return;
  }

  const sourceHeaders =
    getHeadersByName_(sourceSheet, HEADER_ROW);

  const targetHeaders =
    getHeadersByName_(targetSheet, HEADER_ROW);

  const targetNameColumn =
    targetHeaders[normalizeText_('نام و نام خانوادگی')];

  const targetSalesColumn =
    targetHeaders[normalizeText_('فروش')];

  if (!targetNameColumn) {
    ss.toast(
      'ستون «نام و نام خانوادگی» در شیت مقصد پیدا نشد.',
      'خطا',
      6
    );
    return;
  }

  if (!targetSalesColumn) {
    ss.toast(
      'ستون «فروش» در شیت مقصد پیدا نشد.',
      'خطا',
      6
    );
    return;
  }

  // کنترل ستون‌های تماس گیرنده / نتیجه
  for (const pair of CALL_RESULTS) {

    const callerCol =
      sourceHeaders[normalizeText_(pair.caller)];

    const resultCol =
      sourceHeaders[normalizeText_(pair.result)];

    if (!callerCol || !resultCol) {
      ss.toast(
        `ستون «${pair.caller}» یا «${pair.result}» پیدا نشد.`,
        'خطا',
        8
      );
      return;
    }
  }

  const lastRow = sourceSheet.getLastRow();

  if (lastRow < FIRST_DATA_ROW) {
    ss.toast(
      'داده‌ای برای بررسی وجود ندارد.',
      'اطلاعات',
      5
    );
    return;
  }

  let targetRow =
    findFirstEmptyRowByColumn_(
      targetSheet,
      targetNameColumn,
      2
    );

  let copied = 0;

  const noRegistration = [];
  const multipleRegistration = [];
  const emptyCaller = [];

  // ------------------------------------------
  // کل ردیف‌های شیت را بررسی کن
  // ------------------------------------------

  for (
    let sourceRow = FIRST_DATA_ROW;
    sourceRow <= lastRow;
    sourceRow++
  ) {

    if (!rowHasAnyData_(sourceSheet, sourceRow)) {
      continue;
    }

    const matches = [];

    // ----------------------------------------
    // بررسی نتیجه اول تا پنجم
    // ----------------------------------------

    for (const pair of CALL_RESULTS) {

      const callerColumn =
        sourceHeaders[
          normalizeText_(pair.caller)
        ];

      const resultColumn =
        sourceHeaders[
          normalizeText_(pair.result)
        ];

      const resultValue =
        normalizeStatus_(
          sourceSheet
            .getRange(sourceRow, resultColumn)
            .getDisplayValue()
        );

      // فقط نتیجه‌ای که ثبت نام شده باشد
      if (resultValue === 'ثبت نام شده') {

        const callerValue =
          normalizeText_(
            sourceSheet
              .getRange(sourceRow, callerColumn)
              .getDisplayValue()
          );

        matches.push({
          callerValue: callerValue,
          resultField: pair.result
        });
      }
    }

    // هیچ نتیجه ثبت نام شده‌ای ندارد
    if (matches.length === 0) {
      noRegistration.push(sourceRow);
      continue;
    }

    // باید دقیقاً یکی باشد
    if (matches.length > 1) {
      multipleRegistration.push(sourceRow);
      continue;
    }

    const match = matches[0];

    // تماس گیرنده متناظر خالی نباشد
    if (!match.callerValue) {
      emptyCaller.push(sourceRow);
      continue;
    }

    // ----------------------------------------
    // کپی فیلدهای عادی
    // ----------------------------------------

    for (
      const [sourceField, targetField]
      of Object.entries(FIELD_MAPPING)
    ) {

      const sourceColumn =
        sourceHeaders[
          normalizeText_(sourceField)
        ];

      const targetColumn =
        targetHeaders[
          normalizeText_(targetField)
        ];

      if (!sourceColumn || !targetColumn) {
        continue;
      }

      const value =
        sourceSheet
          .getRange(sourceRow, sourceColumn)
          .getValue();

      targetSheet
        .getRange(targetRow, targetColumn)
        .setValue(value);
    }

    // ----------------------------------------
    // فروش = تماس گیرنده متناظر
    // ----------------------------------------

    targetSheet
      .getRange(targetRow, targetSalesColumn)
      .setValue(match.callerValue);

    copied++;

    targetRow =
      findFirstEmptyRowByColumn_(
        targetSheet,
        targetNameColumn,
        targetRow + 1
      );
  }

  // ------------------------------------------
  // گزارش
  // ------------------------------------------

  let message =
    `${copied} نفر با موفقیت منتقل شدند.`;

  if (multipleRegistration.length > 0) {
    message +=
      `\nبیش از یک «ثبت نام شده»: ردیف‌های ${multipleRegistration.join('، ')}`;
  }

  if (emptyCaller.length > 0) {
    message +=
      `\nتماس گیرنده خالی: ردیف‌های ${emptyCaller.join('، ')}`;
  }

  ss.toast(
    message,
    '✅ انتقال ثبت نام شده‌ها',
    10
  );
}


/**
 * نرمال‌سازی مخصوص وضعیت تماس
 * فاصله، نیم‌فاصله و حروف عربی را یکسان می‌کند.
 */
function normalizeStatus_(value) {

  return String(value || '')
    .trim()
    .replace(/\u200c/g, ' ')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ');
}


function getHeadersByName_(sheet, headerRow) {

  const lastColumn = sheet.getLastColumn();

  const headers = sheet
    .getRange(headerRow, 1, 1, lastColumn)
    .getDisplayValues()[0];

  const result = {};

  headers.forEach((header, index) => {
    const normalized = normalizeText_(header);

    if (normalized) {
      result[normalized] = index + 1;
    }
  });

  return result;
}


function findFirstEmptyRowByColumn_(
  sheet,
  column,
  startRow
) {

  const lastRow = Math.max(
    sheet.getLastRow(),
    startRow
  );

  const rowCount =
    lastRow - startRow + 1;

  const values = sheet
    .getRange(
      startRow,
      column,
      rowCount,
      1
    )
    .getDisplayValues();

  for (let i = 0; i < values.length; i++) {

    if (normalizeText_(values[i][0]) === '') {
      return startRow + i;
    }
  }

  return lastRow + 1;
}


function normalizeText_(value) {

  if (value === null || value === undefined) {
    return '';
  }

  return String(value)
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ');
}


function rowHasAnyData_(sheet, row) {

  const lastColumn = sheet.getLastColumn();

  const values = sheet
    .getRange(row, 1, 1, lastColumn)
    .getDisplayValues()[0];

  return values.some(
    value => normalizeText_(value) !== ''
  );
}


function doPost(e) {

  const lock =
    LockService.getScriptLock();


  let requestId = '';


  try {

    lock.waitLock(30000);


    // =====================================================
    // 1) دریافت درخواست
    // =====================================================

    if (
      !e ||
      !e.postData ||
      !e.postData.contents
    ) {

      return jsonResponse_({
        success: false,
        error: 'EMPTY_REQUEST'
      });
    }


    let data;


    try {

      data =
        JSON.parse(
          e.postData.contents
        );

    } catch (error) {

      return jsonResponse_({
        success: false,
        error: 'INVALID_JSON'
      });
    }


    // =====================================================
    // 1.1) Request ID
    //
    // اختیاری است تا سازگاری قبلی حفظ شود.
    // اگر Python آن را بفرستد، درخواست تکراری
    // دوباره داخل Sheet نوشته نمی‌شود.
    // =====================================================

    requestId =
      normalizeWebhookRequestId_(
        data.requestId
      );


    // =====================================================
    // 2) بررسی Secret
    // =====================================================

    const expectedSecret =
      PropertiesService
        .getScriptProperties()
        .getProperty(
          'HERMES_WEBHOOK_SECRET'
        );


    if (!expectedSecret) {

      return respondAndStoreWebhookResult_(
        requestId,
        {
          success: false,
          error: 'SERVER_SECRET_NOT_CONFIGURED'
        }
      );
    }


    if (
      !data.secret ||
      data.secret !== expectedSecret
    ) {

      return jsonResponse_({
        success: false,
        error: 'UNAUTHORIZED'
      });
    }


    // =====================================================
    // 2.1) IDEMPOTENCY / PREVIOUS REQUEST RESULT
    //
    // اگر همین requestId قبلاً کامل شده باشد،
    // نتیجه قبلی برگردانده می‌شود.
    //
    // اگر همین requestId الان در حال پردازش باشد،
    // دوباره در Sheet نوشته نمی‌شود.
    // =====================================================

    if (requestId) {

      const existingRequest =
        getWebhookRequestState_(
          requestId
        );


      if (
        existingRequest &&
        existingRequest.state === 'done' &&
        existingRequest.result
      ) {

        return jsonResponse_(
          Object.assign(
            {},
            existingRequest.result,
            {
              requestId:
                requestId,

              replayed:
                true
            }
          )
        );
      }


      if (
        existingRequest &&
        existingRequest.state === 'processing'
      ) {

        return jsonResponse_({

          success:
            false,

          pending:
            true,

          requestId:
            requestId,

          status:
            'processing',

          message:
            'این درخواست در حال پردازش است.'
        });
      }


      saveWebhookRequestState_(
        requestId,
        {

          requestId:
            requestId,

          state:
            'processing',

          createdAt:
            new Date().toISOString(),

          updatedAt:
            new Date().toISOString(),

          result:
            null
        }
      );
    }


    // =====================================================
    // 3) پیدا کردن شیت
    // =====================================================

    const ss =
      SpreadsheetApp
        .getActiveSpreadsheet();


    const sheet =
      ss.getSheetByName(
        'دیتای اینستاگرام'
      );


    if (!sheet) {

      return respondAndStoreWebhookResult_(
        requestId,
        {
          success: false,
          error: 'SHEET_NOT_FOUND'
        }
      );
    }


    // =====================================================
    // 4) تنظیمات همایش آذرماه
    //
    // مهم:
    // این مقادیر همان ساختار فعلی همایش هستند.
    // =====================================================

    const HEADER_ROW = 1;
    const FIRST_DATA_ROW = 4;


    const headers =
      getHeadersByName_(
        sheet,
        HEADER_ROW
      );


    // =====================================================
    // 5) پیدا کردن ستون‌های اصلی
    // =====================================================

    const instagramColumn =
      headers[
        normalizeText_(
          'آیدی اینستا'
        )
      ];


    const fullNameColumn =
      headers[
        normalizeText_(
          'نام و نام خانوادگی'
        )
      ];


    const phoneColumn =
      headers[
        normalizeText_(
          'شماره تماس'
        )
      ];


    const entryTimeColumn =
      headers[
        normalizeText_(
          'زمان ورود'
        )
      ];


    const imageColumn =
      headers[
        normalizeText_(
          'عکس'
        )
      ];


    if (!instagramColumn) {

      return respondAndStoreWebhookResult_(
        requestId,
        {
          success: false,
          error: 'INSTAGRAM_COLUMN_NOT_FOUND'
        }
      );
    }


    if (!fullNameColumn) {

      return respondAndStoreWebhookResult_(
        requestId,
        {
          success: false,
          error: 'FULL_NAME_COLUMN_NOT_FOUND'
        }
      );
    }


    if (!phoneColumn) {

      return respondAndStoreWebhookResult_(
        requestId,
        {
          success: false,
          error: 'PHONE_COLUMN_NOT_FOUND'
        }
      );
    }


    // =====================================================
    // 6) مقادیر ورودی برای Duplicate Check
    // =====================================================

    const incomingInstagram =
      normalizeInstagram_(
        data.instagramId
      );


    const incomingPhone =
      normalizePhone_(
        data.phoneNumber
      );


    // =====================================================
    // 7) بررسی Duplicate
    //
    // آیدی اینستا
    // +
    // شماره تماس
    // =====================================================

    const lastRow =
      sheet.getLastRow();


    if (
      lastRow >=
      FIRST_DATA_ROW
    ) {

      const rowCount =
        lastRow -
        FIRST_DATA_ROW +
        1;


      const instagramValues =
        sheet
          .getRange(
            FIRST_DATA_ROW,
            instagramColumn,
            rowCount,
            1
          )
          .getDisplayValues();


      const phoneValues =
        sheet
          .getRange(
            FIRST_DATA_ROW,
            phoneColumn,
            rowCount,
            1
          )
          .getDisplayValues();


      for (
        let i = 0;
        i < rowCount;
        i++
      ) {

        const row =
          FIRST_DATA_ROW + i;


        const existingInstagram =
          normalizeInstagram_(
            instagramValues[i][0]
          );


        const existingPhone =
          normalizePhone_(
            phoneValues[i][0]
          );


        // ---------------------------------------------
        // Instagram تکراری
        // ---------------------------------------------

        if (
          incomingInstagram &&
          existingInstagram &&
          incomingInstagram ===
            existingInstagram
        ) {

          return respondAndStoreWebhookResult_(
            requestId,
            {

              success:
                false,

              duplicate:
                true,

              duplicateBy:
                'instagramId',

              row:
                row,

              value:
                data.instagramId || '',

              message:
                `این آیدی اینستاگرام قبلاً در ردیف ${row} ثبت شده است.`
            }
          );
        }


        // ---------------------------------------------
        // شماره تماس تکراری
        // ---------------------------------------------

        if (
          incomingPhone &&
          existingPhone &&
          incomingPhone ===
            existingPhone
        ) {

          return respondAndStoreWebhookResult_(
            requestId,
            {

              success:
                false,

              duplicate:
                true,

              duplicateBy:
                'phoneNumber',

              row:
                row,

              value:
                data.phoneNumber || '',

              message:
                `این شماره تماس قبلاً در ردیف ${row} ثبت شده است.`
            }
          );
        }
      }
    }


    // =====================================================
    // 8) پیدا کردن اولین ردیف واقعاً خالی
    //
    // یک ردیف فقط وقتی خالی است که:
    //
    // آیدی اینستا = خالی
    // نام و نام خانوادگی = خالی
    // شماره تماس = خالی
    //
    // بنابراین فقط خالی بودن آیدی اینستا کافی نیست.
    // =====================================================

    let targetRow = null;


    if (
      lastRow >=
      FIRST_DATA_ROW
    ) {

      const rowCount =
        lastRow -
        FIRST_DATA_ROW +
        1;


      const instagramValuesForEmptyRow =
        sheet
          .getRange(
            FIRST_DATA_ROW,
            instagramColumn,
            rowCount,
            1
          )
          .getDisplayValues();


      const fullNameValuesForEmptyRow =
        sheet
          .getRange(
            FIRST_DATA_ROW,
            fullNameColumn,
            rowCount,
            1
          )
          .getDisplayValues();


      const phoneValuesForEmptyRow =
        sheet
          .getRange(
            FIRST_DATA_ROW,
            phoneColumn,
            rowCount,
            1
          )
          .getDisplayValues();


      for (
        let i = 0;
        i < rowCount;
        i++
      ) {

        const existingInstagram =
          normalizeText_(
            instagramValuesForEmptyRow[i][0]
          );


        const existingFullName =
          normalizeText_(
            fullNameValuesForEmptyRow[i][0]
          );


        const existingPhone =
          normalizeText_(
            phoneValuesForEmptyRow[i][0]
          );


        if (
          !existingInstagram &&
          !existingFullName &&
          !existingPhone
        ) {

          targetRow =
            FIRST_DATA_ROW + i;

          break;
        }
      }
    }


    // اگر بین ردیف‌های فعلی
    // ردیف واقعاً خالی پیدا نشد
    // بعد از آخرین ردیف نوشته شود.

    if (!targetRow) {

      targetRow =
        Math.max(
          lastRow + 1,
          FIRST_DATA_ROW
        );
    }


    // =====================================================
    // 9) زمان ورود
    // =====================================================

    if (entryTimeColumn) {

      const entryTimeCell =
        sheet.getRange(
          targetRow,
          entryTimeColumn
        );


      entryTimeCell
        .setValue(
          new Date()
        )
        .setNumberFormat(
          'yyyy/MM/dd HH:mm:ss'
        );
    }


    // =====================================================
    // 10) ذخیره عکس در Google Drive
    // =====================================================

    let imageUrl = '';


    if (data.imageBase64) {

      imageUrl =
        saveImageToDrive_(
          data.imageBase64,

          data.imageFileName ||
            (
              'telegram_' +
              Date.now() +
              '.jpg'
            ),

          data.imageMimeType ||
            'image/jpeg'
        );
    }


    // =====================================================
    // 11) JSON → Sheet
    //
    // Mapping همایش آذرماه
    //
    // این Mapping عمداً همان Mapping فعلی همایش است.
    // =====================================================

    const FIELD_MAPPING = {

      instagramId:
        'آیدی اینستا',

      fullName:
        'نام و نام خانوادگی',

      phoneNumber:
        'شماره تماس',

      job:
        'شغل',

      employeeCount:
        'تعداد پرسنل',

      city:
        'شهر',

      challenge:
        'چالش',

      description:
        'توضیحات',

      imageUrl:
        'عکس'
    };


    data.imageUrl =
      imageUrl;


    // =====================================================
    // 12) نوشتن اطلاعات
    // =====================================================

    for (
      const [
        jsonField,
        sheetField
      ]
      of Object.entries(
        FIELD_MAPPING
      )
    ) {

      const column =
        headers[
          normalizeText_(
            sheetField
          )
        ];


      if (!column) {
        continue;
      }


      const value =
        data[jsonField] ??
        '';


      sheet
        .getRange(
          targetRow,
          column
        )
        .setValue(
          value
        );
    }


    SpreadsheetApp.flush();


    // =====================================================
    // 13) پاسخ موفق
    // =====================================================

    return respondAndStoreWebhookResult_(
      requestId,
      {

        success:
          true,

        duplicate:
          false,

        row:
          targetRow,

        imageUrl:
          imageUrl,

        message:
          'اطلاعات با موفقیت ثبت شد.'
      }
    );


  } catch (error) {

    return respondAndStoreWebhookResult_(
      requestId,
      {

        success:
          false,

        error:
          error &&
          error.message
            ? error.message
            : String(error)
      }
    );


  } finally {

    try {

      lock.releaseLock();

    } catch (_) {
    }
  }
}


function normalizeInstagram_(value) {

  let text =
    normalizeText_(
      value
    )
      .toLowerCase();

  if (!text) {
    return '';
  }

  // @username → username
  text =
    text.replace(
      /^@+/,
      ''
    );

  // اگر URL اینستاگرام باشد
  text =
    text.replace(
      /^https?:\/\/(www\.)?instagram\.com\//,
      ''
    );

  text =
    text
      .split('?')[0]
      .split('#')[0]
      .replace(/^\/+|\/+$/g, '');

  return text;
}


function normalizePhone_(value) {

  let text =
    String(
      value || ''
    )
      .trim();


  // اعداد فارسی
  text =
    text.replace(
      /[۰-۹]/g,
      digit =>
        String(
          '۰۱۲۳۴۵۶۷۸۹'
            .indexOf(digit)
        )
    );


  // اعداد عربی
  text =
    text.replace(
      /[٠-٩]/g,
      digit =>
        String(
          '٠١٢٣٤٥٦٧٨٩'
            .indexOf(digit)
        )
    );


  // فقط عدد
  text =
    text.replace(
      /\D/g,
      ''
    );


  if (!text) {
    return '';
  }


  // 0098912... → 0912...
  if (
    text.startsWith('0098')
  ) {

    text =
      '0' +
      text.substring(4);
  }


  // 98912... → 0912...
  else if (
    text.startsWith('98') &&
    text.length === 12
  ) {

    text =
      '0' +
      text.substring(2);
  }


  return text;
}
/**
 * پاسخ JSON استاندارد
 */
function jsonResponse_(data) {

  return ContentService
    .createTextOutput(
      JSON.stringify(data)
    )
    .setMimeType(
      ContentService.MimeType.JSON
    );
}

// =========================================================
// WEB APP HEALTH CHECK + REQUEST STATUS
// همایش آذرماه
// =========================================================

function doGet(e) {

  const action =
    e && e.parameter
      ? String(
          e.parameter.action || ''
        )
          .trim()
          .toLowerCase()
      : '';


  // ---------------------------------------------------------
  // 1) Health Check عادی
  // ---------------------------------------------------------

  if (
    action !== 'status'
  ) {

    return jsonResponse_({

      success:
        true,

      status:
        'online',

      version:
        'azar-event-v2',

      message:
        'Azar Event Telegram webhook is ready'
    });
  }


  // ---------------------------------------------------------
  // 2) Status lookup
  //
  // GET:
  // ?action=status
  // &requestId=...
  // &secret=...
  // ---------------------------------------------------------

  const expectedSecret =
    PropertiesService
      .getScriptProperties()
      .getProperty(
        'HERMES_WEBHOOK_SECRET'
      );


  if (!expectedSecret) {

    return jsonResponse_({

      success:
        false,

      error:
        'SERVER_SECRET_NOT_CONFIGURED'
    });
  }


  const suppliedSecret =
    e && e.parameter
      ? String(
          e.parameter.secret || ''
        )
      : '';


  if (
    !suppliedSecret ||
    suppliedSecret !==
      expectedSecret
  ) {

    return jsonResponse_({

      success:
        false,

      error:
        'UNAUTHORIZED'
    });
  }


  const requestId =
    normalizeWebhookRequestId_(
      e && e.parameter
        ? e.parameter.requestId
        : ''
    );


  if (!requestId) {

    return jsonResponse_({

      success:
        false,

      error:
        'REQUEST_ID_REQUIRED'
    });
  }


  const requestState =
    getWebhookRequestState_(
      requestId
    );


  if (!requestState) {

    return jsonResponse_({

      success:
        true,

      found:
        false,

      requestId:
        requestId,

      status:
        'not_found'
    });
  }


  if (
    requestState.state ===
      'done' &&
    requestState.result
  ) {

    const savedResult =
      Object.assign(
        {},
        requestState.result,
        {

          requestId:
            requestId,

          requestStatus:
            'done'
        }
      );


    return jsonResponse_(
      savedResult
    );
  }


  return jsonResponse_({

    success:
      true,

    found:
      true,

    requestId:
      requestId,

    status:
      'processing',

    requestStatus:
      'processing',

    updatedAt:
      requestState.updatedAt || ''
  });
}


// =========================================================
// END FUNCTION: doGet
// =========================================================



// =========================================================
// WEBHOOK REQUEST STATE / IDEMPOTENCY
// AZAR EVENT
// =========================================================

const WEBHOOK_REQUEST_STATE_PREFIX =
  'AZAR_EVENT_WEBHOOK_REQUEST_';


function normalizeWebhookRequestId_(value) {

  const requestId =
    String(value || '')
      .trim();


  if (!requestId) {
    return '';
  }


  if (
    requestId.length > 120 ||
    !/^[A-Za-z0-9._:-]+$/.test(requestId)
  ) {

    return '';
  }


  return requestId;
}


function getWebhookRequestState_(
  requestId
) {

  const normalizedRequestId =
    normalizeWebhookRequestId_(
      requestId
    );


  if (!normalizedRequestId) {
    return null;
  }


  const raw =
    PropertiesService
      .getScriptProperties()
      .getProperty(
        WEBHOOK_REQUEST_STATE_PREFIX +
        normalizedRequestId
      );


  if (!raw) {
    return null;
  }


  try {

    return JSON.parse(
      raw
    );

  } catch (_) {

    return null;
  }
}


function saveWebhookRequestState_(
  requestId,
  state
) {

  const normalizedRequestId =
    normalizeWebhookRequestId_(
      requestId
    );


  if (!normalizedRequestId) {
    return;
  }


  PropertiesService
    .getScriptProperties()
    .setProperty(
      WEBHOOK_REQUEST_STATE_PREFIX +
      normalizedRequestId,
      JSON.stringify(state)
    );
}


function respondAndStoreWebhookResult_(
  requestId,
  result
) {

  const normalizedRequestId =
    normalizeWebhookRequestId_(
      requestId
    );


  if (normalizedRequestId) {

    const previousState =
      getWebhookRequestState_(
        normalizedRequestId
      );


    saveWebhookRequestState_(
      normalizedRequestId,
      {

        requestId:
          normalizedRequestId,

        state:
          'done',

        createdAt:
          previousState &&
          previousState.createdAt
            ? previousState.createdAt
            : new Date().toISOString(),

        updatedAt:
          new Date().toISOString(),

        result:
          result
      }
    );
  }


  if (normalizedRequestId) {

    return jsonResponse_(
      Object.assign(
        {},
        result,
        {

          requestId:
            normalizedRequestId
        }
      )
    );
  }


  return jsonResponse_(
    result
  );
}


// =========================================================
// END WEBHOOK REQUEST STATE / IDEMPOTENCY
// =========================================================





const DRIVE_IMAGE_FOLDER_ID =
  'REPLACE_WITH_GOOGLE_DRIVE_FOLDER_ID';


function saveImageToDrive_(
  base64Data,
  fileName,
  mimeType
) {

  if (!base64Data) {
    return '';
  }


  const folder =
    DriveApp.getFolderById(
      DRIVE_IMAGE_FOLDER_ID
    );


  const bytes =
    Utilities.base64Decode(
      base64Data
    );


  const blob =
    Utilities.newBlob(
      bytes,
      mimeType || 'image/jpeg',
      fileName ||
        (
          'image_' +
          Date.now() +
          '.jpg'
        )
    );


  const file =
    folder.createFile(
      blob
    );


  return file.getUrl();
}


function testDriveAccess() {

  const folder =
    DriveApp.getFolderById(
      DRIVE_IMAGE_FOLDER_ID
    );

  Logger.log(
    folder.getName()
  );
}


function testDriveWriteAccess() {

  const folder =
    DriveApp.getFolderById(
      DRIVE_IMAGE_FOLDER_ID
    );


  const testFile =
    folder.createFile(
      'permission-test.txt',
      'Drive write permission test'
    );


  Logger.log(
    testFile.getUrl()
  );


  // فایل تست فوراً به Trash برود
  testFile.setTrashed(true);
}






// =========================================================
// AZAR EVENT MANAGEMENT DASHBOARD
// روزانه / ماهانه / سالانه شمسی
// =========================================================

function buildDashboard() {

  const ss =
    SpreadsheetApp.getActiveSpreadsheet();


  // منبع همایش آذرماه
  const crm =
    ss.getSheetByName(
      CONFIG.SHEET_NAME
    );


  if (!crm) {

    throw new Error(
      'شیت اطلاعات همایش پیدا نشد: ' +
      CONFIG.SHEET_NAME
    );
  }


  // =====================================================
  // Dashboard را در صورت نبودن بساز
  // =====================================================

  let dashboard =
    ss.getSheetByName(
      'Dashboard'
    );


  if (!dashboard) {

    dashboard =
      ss.insertSheet(
        'Dashboard'
      );
  }


  dashboard.setFrozenRows(0);
  dashboard.setFrozenColumns(0);


  // =====================================================
  // 1) FILTERS
  // =====================================================

  let reportMode =
    normalizeText_(
      dashboard
        .getRange('B4')
        .getDisplayValue()
    );


  if (
    ![
      'روزانه',
      'ماهانه',
      'سالانه'
    ].includes(reportMode)
  ) {

    reportMode =
      'روزانه';
  }


  const rawDateValue =
    dashboard
      .getRange('D4')
      .getValue();


  const dateInput =
    toEnglishDigits_(
      dashboard
        .getRange('D4')
        .getDisplayValue()
    ).trim();


  let jDate = null;


  // تاریخ شمسی
  if (
    /^\d{4}\/\d{1,2}\/\d{1,2}$/
      .test(dateInput)
  ) {

    const p =
      dateInput
        .split('/')
        .map(Number);


    if (
      p[0] >= 1300 &&
      p[0] <= 1600 &&
      p[1] >= 1 &&
      p[1] <= 12 &&
      p[2] >= 1 &&
      p[2] <= 31
    ) {

      jDate = {
        jy: p[0],
        jm: p[1],
        jd: p[2]
      };
    }
  }


  // Date واقعی
  if (
    !jDate &&
    rawDateValue instanceof Date &&
    !isNaN(
      rawDateValue.getTime()
    )
  ) {

    jDate =
      gregorianDateToJalali_(
        rawDateValue
      );
  }


  // تاریخ میلادی متنی
  if (
    !jDate &&
    /^\d{4}\/\d{1,2}\/\d{1,2}$/
      .test(dateInput)
  ) {

    const p =
      dateInput
        .split('/')
        .map(Number);


    if (
      p[0] >= 1900 &&
      p[0] <= 2200
    ) {

      jDate =
        toJalali_(
          p[0],
          p[1],
          p[2]
        );
    }
  }


  // امروز
  if (!jDate) {

    jDate =
      gregorianDateToJalali_(
        new Date()
      );
  }


  const jalaliText =
    formatJalaliDate_(
      jDate.jy,
      jDate.jm,
      jDate.jd
    );


  const reportRange =
    getJalaliDashboardRange_(
      reportMode,
      jDate.jy,
      jDate.jm,
      jDate.jd
    );


  // =====================================================
  // 2) INTERNAL CHART DATA
  // =====================================================

  let chartData =
    ss.getSheetByName(
      '_DashboardData'
    );


  if (!chartData) {

    chartData =
      ss.insertSheet(
        '_DashboardData'
      );
  }


  chartData.clear();


  // =====================================================
  // 3) HEADERS
  // =====================================================

  const HEADER_ROW = 1;

  const FIRST_DATA_ROW =
    CONFIG.FIRST_DATA_ROW || 4;


  const headers =
    getHeadersByName_(
      crm,
      HEADER_ROW
    );


  const timeCol =
    headers[
      normalizeText_(
        'زمان ورود'
      )
    ];


  const instagramCol =
    headers[
      normalizeText_(
        'آیدی اینستا'
      )
    ];


  const phoneCol =
    headers[
      normalizeText_(
        'شماره تماس'
      )
    ];


  const firstCallerCol =
    headers[
      normalizeText_(
        'تماس گیرنده اول'
      )
    ];


  if (!timeCol) {

    throw new Error(
      'ستون «زمان ورود» پیدا نشد.'
    );
  }


  if (!instagramCol) {

    throw new Error(
      'ستون «آیدی اینستا» پیدا نشد.'
    );
  }


  if (!phoneCol) {

    throw new Error(
      'ستون «شماره تماس» پیدا نشد.'
    );
  }


  if (!firstCallerCol) {

    throw new Error(
      'ستون «تماس گیرنده اول» پیدا نشد.'
    );
  }


  const PAIRS = [

    {
      stage: 'تماس اول',
      caller: 'تماس گیرنده اول',
      result: 'نتیجه اول'
    },

    {
      stage: 'تماس دوم',
      caller: 'تماس گیرنده دوم',
      result: 'نتیجه دوم'
    },

    {
      stage: 'تماس سوم',
      caller: 'تماس گیرنده سوم',
      result: 'نتیجه سوم'
    },

    {
      stage: 'تماس چهارم',
      caller: 'تماس گیرنده چهارم',
      result: 'نتیجه چهارم'
    },

    {
      stage: 'تماس پنجم',
      caller: 'تماس گیرنده پنجم',
      result: 'نتیجه پنجم'
    }
  ];


  // =====================================================
  // 4) DATA
  // =====================================================

  const lastRow =
    crm.getLastRow();


  const lastColumn =
    crm.getLastColumn();


  let rows = [];


  if (
    lastRow >=
    FIRST_DATA_ROW
  ) {

    rows =
      crm
        .getRange(
          FIRST_DATA_ROW,
          1,
          lastRow -
            FIRST_DATA_ROW +
            1,
          lastColumn
        )
        .getValues();
  }


  // =====================================================
  // 5) STATISTICS
  // =====================================================

  let totalLeads = 0;
  let periodLeads = 0;

  let totalContacts = 0;

  let contactedLeads = 0;
  let noActionLeads = 0;

  let registrations = 0;
  let cancels = 0;

  let hasTimeCount = 0;
  let noTimeCount = 0;


  const callerStats = {};
  const resultStats = {};
  const stageStats = {};


  PAIRS.forEach(
    pair => {

      stageStats[
        pair.stage
      ] = {

        contacts: 0,

        registered: 0
      };
    }
  );


  const trend =
    createJalaliTrendBuckets_(
      reportMode,
      jDate.jy,
      jDate.jm
    );


  // =====================================================
  // 6) ANALYZE
  // =====================================================

  rows.forEach(
    row => {

      // -----------------------------------------------
      // فقط ردیف واقعی لید
      //
      // آیدی اینستا یا تلفن باید وجود داشته باشد
      // -----------------------------------------------

      const leadInstagram =
        instagramCol
          ? normalizeText_(
              row[
                instagramCol - 1
              ]
            )
          : '';


      const leadPhone =
        phoneCol
          ? normalizePhone_(
              row[
                phoneCol - 1
              ]
            )
          : '';


      if (
        !leadInstagram &&
        !leadPhone
      ) {

        return;
      }


      totalLeads++;


      // =================================================
      // اقدام شده / اقدام نشده
      // =================================================

      const firstCaller =
        normalizeText_(
          row[
            firstCallerCol - 1
          ]
        );


      if (firstCaller) {

        contactedLeads++;

      } else {

        noActionLeads++;
      }


      // =================================================
      // TIME
      // =================================================

      const entryTime =
        row[
          timeCol - 1
        ];


      const hasTime =
        entryTime instanceof Date &&
        !isNaN(
          entryTime.getTime()
        );


      if (hasTime) {

        hasTimeCount++;

      } else {

        noTimeCount++;
      }


      const inPeriod =
        hasTime &&
        entryTime >=
          reportRange.start &&
        entryTime <
          reportRange.end;


      let bucket = '';


      if (inPeriod) {

        periodLeads++;


        bucket =
          getJalaliTrendBucketKey_(
            reportMode,
            entryTime
          );


        if (trend[bucket]) {

          trend[
            bucket
          ].leads++;
        }
      }


      let leadRegistered =
        false;


      let leadCancelled =
        false;


      // =================================================
      // ALL CALL STAGES
      // =================================================

      PAIRS.forEach(
        pair => {

          const callerCol =
            headers[
              normalizeText_(
                pair.caller
              )
            ];


          const resultCol =
            headers[
              normalizeText_(
                pair.result
              )
            ];


          if (
            !callerCol ||
            !resultCol
          ) {

            return;
          }


          const caller =
            normalizeText_(
              row[
                callerCol - 1
              ]
            );


          const result =
            normalizeStatus_(
              row[
                resultCol - 1
              ]
            );


          // تماس
          if (caller) {

            totalContacts++;


            stageStats[
              pair.stage
            ].contacts++;


            if (!callerStats[caller]) {

              callerStats[
                caller
              ] = {

                total: 0,

                registered: 0
              };
            }


            callerStats[
              caller
            ].total++;
          }


          // نتیجه
          if (result) {

            resultStats[
              result
            ] =
              (
                resultStats[
                  result
                ] || 0
              ) + 1;
          }


          // ثبت نام
          if (
            isRegisteredDashboardResult_(
              result
            )
          ) {

            leadRegistered =
              true;


            stageStats[
              pair.stage
            ].registered++;


            if (caller) {

              callerStats[
                caller
              ].registered++;
            }
          }


          // لغو
          if (
            isCancelledDashboardResult_(
              result
            )
          ) {

            leadCancelled =
              true;
          }
        }
      );


      if (leadRegistered) {

        registrations++;


        if (
          inPeriod &&
          bucket &&
          trend[bucket]
        ) {

          trend[
            bucket
          ].registered++;
        }
      }


      if (leadCancelled) {

        cancels++;
      }
    }
  );


  // =====================================================
  // 7) CALCULATIONS
  // =====================================================

  const followRate =
    totalLeads > 0
      ? (
          contactedLeads /
          totalLeads *
          100
        )
      : 0;


  const conversionRate =
    contactedLeads > 0
      ? (
          registrations /
          contactedLeads *
          100
        )
      : 0;


  const trendRows =
    Object
      .values(
        trend
      )
      .map(
        item => [

          item.label,

          item.leads,

          item.registered
        ]
      );


  // =====================================================
  // CALLER STATISTICS
  // =====================================================

  const callerObjects =
    Object
      .entries(
        callerStats
      )
      .map(
        ([name, stat]) => {

          const rate =
            stat.total > 0
              ? (
                  stat.registered /
                  stat.total *
                  100
                )
              : 0;


          return {

            name:

              name,

            total:
              stat.total,

            registered:
              stat.registered,

            rate:
              rate
          };
        }
      );


  const volumeRows =
    [...callerObjects]
      .sort(
        (a, b) =>
          b.total -
          a.total
      );


  const rankingRows =
    [...callerObjects]
      .sort(
        (a, b) => {

          if (
            b.registered !==
            a.registered
          ) {

            return (
              b.registered -
              a.registered
            );
          }


          if (
            b.rate !==
            a.rate
          ) {

            return (
              b.rate -
              a.rate
            );
          }


          return (
            b.total -
            a.total
          );
        }
      )
      .map(
        (item, index) => [

          index + 1,

          item.name,

          item.total,

          item.registered,

          item.rate
            .toFixed(1) +
            '%'
        ]
      );


  // =====================================================
  // RESULTS
  // =====================================================

  const resultTotal =
    Object
      .values(
        resultStats
      )
      .reduce(
        (sum, value) =>
          sum + value,
        0
      );


  const resultRows =
    Object
      .entries(
        resultStats
      )
      .sort(
        (a, b) =>
          b[1] -
          a[1]
      )
      .map(
        ([name, count]) => [

          name,

          count,

          resultTotal > 0
            ? (
                count /
                resultTotal *
                100
              ).toFixed(1) +
              '%'
            : '0.0%'
        ]
      );


  // =====================================================
  // STAGES
  // =====================================================

  const stageRows =
    PAIRS.map(
      pair => {

        const stat =
          stageStats[
            pair.stage
          ];


        const rate =
          stat.contacts > 0
            ? (
                stat.registered /
                stat.contacts *
                100
              )
            : 0;


        return [

          pair.stage,

          stat.contacts,

          stat.registered,

          rate
            .toFixed(1) +
            '%'
        ];
      }
    );


  // =====================================================
  // 8) CLEAN DASHBOARD
  // =====================================================

  try {

    dashboard
      .getCharts()
      .forEach(
        chart => {

          try {

            dashboard.removeChart(
              chart
            );

          } catch (_) {}
        }
      );

  } catch (_) {}


  try {

    dashboard
      .getBandings()
      .forEach(
        banding => {

          try {

            banding.remove();

          } catch (_) {}
        }
      );

  } catch (_) {}


  const cleanRows =
    Math.min(
      120,
      dashboard.getMaxRows()
    );


  const cleanCols =
    Math.min(
      26,
      dashboard.getMaxColumns()
    );


  try {

    dashboard
      .getRange(
        1,
        1,
        cleanRows,
        cleanCols
      )
      .breakApart();

  } catch (_) {}


  dashboard
    .getRange(
      1,
      1,
      cleanRows,
      cleanCols
    )
    .clearContent()
    .clearFormat()
    .clearDataValidations();


  try {

    dashboard.showColumns(
      1,
      Math.min(
        dashboard.getMaxColumns(),
        26
      )
    );

  } catch (_) {}


  dashboard
    .setHiddenGridlines(
      true
    );


  dashboard
    .setRightToLeft(
      true
    );


  // =====================================================
  // 9) SIZE / STYLE
  // =====================================================

  const widths = [

    135, 110,
    135, 110,
    135, 110,
    135, 110,
    135, 110,
    135, 110
  ];


  widths.forEach(
    (width, index) => {

      dashboard
        .setColumnWidth(
          index + 1,
          width
        );
    }
  );


  for (
    let r = 1;
    r <= 90;
    r++
  ) {

    dashboard
      .setRowHeight(
        r,
        28
      );
  }


  dashboard
    .setRowHeight(
      1,
      34
    );


  dashboard
    .setRowHeight(
      2,
      34
    );


  dashboard
    .setRowHeight(
      4,
      34
    );


  dashboard
    .getRange(
      'A1:L90'
    )
    .setFontFamily(
      'Arial'
    )
    .setFontSize(
      10
    )
    .setHorizontalAlignment(
      'center'
    )
    .setVerticalAlignment(
      'middle'
    )
    .setBackground(
      '#FFFFFF'
    );


  // =====================================================
  // 10) TITLE
  // =====================================================

  dashboard
    .getRange(
      'A1:L2'
    )
    .merge()
    .setValue(
      'داشبورد مدیریتی همایش آذرماه'
    )
    .setFontWeight(
      'bold'
    )
    .setFontSize(
      21
    )
    .setFontColor(
      '#17324D'
    )
    .setBackground(
      '#EDF5FC'
    )
    .setBorder(
      true,
      true,
      true,
      true,
      false,
      false,
      '#C5D7E8',
      SpreadsheetApp
        .BorderStyle
        .SOLID_THICK
    );


  // =====================================================
  // 11) FILTER BAR
  // =====================================================

  const modeRule =
    SpreadsheetApp
      .newDataValidation()
      .requireValueInList(
        [
          'روزانه',
          'ماهانه',
          'سالانه'
        ],
        true
      )
      .setAllowInvalid(
        false
      )
      .build();


  dashboard
    .getRange('A4')
    .setValue(
      'نوع گزارش'
    );


  dashboard
    .getRange('B4')
    .setValue(
      reportMode
    )
    .setDataValidation(
      modeRule
    )
    .setBackground(
      '#E7F2FF'
    );


  dashboard
    .getRange('C4')
    .setValue(
      'تاریخ شمسی'
    );


  dashboard
    .getRange('D4')
    .setNumberFormat('@')
    .setValue(
      jalaliText
    )
    .setBackground(
      '#FFF4D6'
    );


  dashboard
    .getRange('E4')
    .setValue(
      'بازه گزارش'
    );


  dashboard
    .getRange(
      'F4:H4'
    )
    .merge()
    .setValue(
      getJalaliRangeText_(
        reportMode,
        jDate.jy,
        jDate.jm,
        jDate.jd
      )
    );


  dashboard
    .getRange(
      'A4:H4'
    )
    .setFontWeight(
      'bold'
    )
    .setFontColor(
      '#17324D'
    )
    .setBorder(
      true,
      true,
      true,
      true,
      true,
      true,
      '#CBD9E6',
      SpreadsheetApp
        .BorderStyle
        .SOLID
    );


  // =====================================================
  // 12) KPI
  // =====================================================

  dashboardKpiV5_(
    dashboard,
    'A6:B8',
    'کل لیدها',
    totalLeads,
    '#FFF4D6'
  );


  dashboardKpiV5_(
    dashboard,
    'C6:D8',
    'لید جدید بازه',
    periodLeads,
    '#E7F2FF'
  );


  dashboardKpiV5_(
    dashboard,
    'E6:F8',
    'اقدام نشده',
    noActionLeads,
    '#FFE4E4'
  );


  dashboardKpiV5_(
    dashboard,
    'G6:H8',
    'کل تماس‌ها',
    totalContacts,
    '#E2F7EA'
  );


  dashboardKpiV5_(
    dashboard,
    'I6:J8',
    'ثبت‌نام‌شده‌ها',
    registrations,
    '#E3F7EB'
  );


  dashboardKpiV5_(
    dashboard,
    'K6:L8',
    'کنسلی‌ها',
    cancels,
    '#FFE6E6'
  );


  dashboardKpiV5_(
    dashboard,
    'E9:H11',
    'نرخ پیگیری',
    followRate
      .toFixed(1) +
      '%',
    '#EEE9FF'
  );


  // =====================================================
  // 13) CHART DATA
  // =====================================================

  chartData
    .getRange(
      'A1:C1'
    )
    .setValues([
      [

        reportMode === 'روزانه'
          ? 'ساعت'
          : reportMode === 'ماهانه'
            ? 'روز'
            : 'ماه',

        'لید جدید',

        'ثبت نام'
      ]
    ]);


  if (trendRows.length) {

    chartData
      .getRange(
        2,
        1,
        trendRows.length,
        3
      )
      .setValues(
        trendRows
      );
  }


  chartData
    .getRange(
      'E1:F1'
    )
    .setValues([
      [
        'تماس‌گیرنده',
        'تعداد تماس'
      ]
    ]);


  if (volumeRows.length) {

    chartData
      .getRange(
        2,
        5,
        volumeRows.length,
        2
      )
      .setValues(
        volumeRows.map(
          item => [

            item.name,

            item.total
          ]
        )
      );
  }


  chartData
    .getRange(
      'H1:I1'
    )
    .setValues([
      [
        'نتیجه',
        'تعداد'
      ]
    ]);


  if (resultRows.length) {

    chartData
      .getRange(
        2,
        8,
        resultRows.length,
        2
      )
      .setValues(
        resultRows.map(
          item => [

            item[0],

            item[1]
          ]
        )
      );
  }


  // =====================================================
  // 14) CHARTS
  // =====================================================

  const topChartRow =
    13;


  const hasTrendData =
    trendRows.some(
      row =>
        Number(row[1]) > 0 ||
        Number(row[2]) > 0
    );


  // -----------------------------------------------------
  // TREND
  // -----------------------------------------------------

  if (hasTrendData) {

    try {

      const trendChart =
        dashboard
          .newChart()
          .setChartType(
            reportMode === 'روزانه'
              ? Charts.ChartType.COLUMN
              : Charts.ChartType.LINE
          )
          .addRange(
            chartData.getRange(
              1,
              1,
              trendRows.length + 1,
              3
            )
          )
          .setPosition(
            topChartRow,
            1,
            0,
            0
          )
          .setOption(
            'title',
            reportMode === 'روزانه'
              ? 'ورودی لید بر اساس ساعت'
              : reportMode === 'ماهانه'
                ? 'روند ورود لید در ماه'
                : 'روند ورود لید در سال'
          )
          .setOption(
            'width',
            610
          )
          .setOption(
            'height',
            300
          )
          .setOption(
            'legend',
            {
              position: 'top'
            }
          )
          .setOption(
            'vAxis',
            {
              minValue: 0,
              format: '0'
            }
          )
          .setOption(
            'backgroundColor',
            '#FFFFFF'
          )
          .build();


      dashboard.insertChart(
        trendChart
      );

    } catch (error) {

      console.log(
        'trend chart: ' +
        error
      );
    }

  } else {

    dashboard
      .getRange(
        `A${topChartRow}:F${topChartRow + 10}`
      )
      .merge()
      .setValue(
        'برای این بازه داده زمانی کافی وجود ندارد'
      )
      .setBackground(
        '#F8FAFC'
      )
      .setFontColor(
        '#78909C'
      )
      .setFontWeight(
        'bold'
      );
  }


  // -----------------------------------------------------
  // RESULTS PIE
  // -----------------------------------------------------

  if (
    resultRows.length &&
    resultTotal > 0
  ) {

    try {

      const resultChart =
        dashboard
          .newChart()
          .setChartType(
            Charts.ChartType.PIE
          )
          .addRange(
            chartData.getRange(
              1,
              8,
              resultRows.length + 1,
              2
            )
          )
          .setPosition(
            topChartRow,
            7,
            0,
            0
          )
          .setOption(
            'title',
            'توزیع نتایج تماس'
          )
          .setOption(
            'pieHole',
            0.58
          )
          .setOption(
            'pieSliceText',
            'percentage'
          )
          .setOption(
            'legend',
            {
              position: 'right'
            }
          )
          .setOption(
            'width',
            610
          )
          .setOption(
            'height',
            300
          )
          .setOption(
            'backgroundColor',
            '#FFFFFF'
          )
          .build();


      dashboard.insertChart(
        resultChart
      );

    } catch (error) {

      console.log(
        'result chart: ' +
        error
      );
    }
  }


  // =====================================================
  // 15) CALLER VOLUME + RANKING
  // =====================================================

  const secondRow =
    27;


  if (volumeRows.length) {

    try {

      const callerChart =
        dashboard
          .newChart()
          .setChartType(
            Charts.ChartType.BAR
          )
          .addRange(
            chartData.getRange(
              1,
              5,
              volumeRows.length + 1,
              2
            )
          )
          .setPosition(
            secondRow,
            1,
            0,
            0
          )
          .setOption(
            'title',
            'حجم تماس هر تماس‌گیرنده'
          )
          .setOption(
            'legend',
            {
              position: 'none'
            }
          )
          .setOption(
            'width',
            610
          )
          .setOption(
            'height',
            300
          )
          .setOption(
            'hAxis',
            {
              minValue: 0,
              format: '0'
            }
          )
          .setOption(
            'backgroundColor',
            '#FFFFFF'
          )
          .build();


      dashboard.insertChart(
        callerChart
      );

    } catch (error) {

      console.log(
        'caller chart: ' +
        error
      );
    }
  }


  dashboardSectionV5_(
    dashboard,
    `G${secondRow}:L${secondRow}`,
    'رتبه‌بندی عملکرد تماس‌گیرندگان'
  );


  dashboard
    .getRange(
      secondRow + 1,
      7,
      1,
      5
    )
    .setValues([
      [
        'رتبه',
        'تماس‌گیرنده',
        'تعداد تماس',
        'ثبت نام',
        'نرخ تبدیل'
      ]
    ]);


  if (rankingRows.length) {

    dashboard
      .getRange(
        secondRow + 2,
        7,
        rankingRows.length,
        5
      )
      .setValues(
        rankingRows
      );
  }


  dashboardTableV5_(
    dashboard,
    secondRow + 1,
    7,
    Math.max(
      rankingRows.length + 1,
      2
    ),
    5
  );


  // =====================================================
  // 16) DETAIL TABLES
  // =====================================================

  const detailRow =
    43;


  dashboardSectionV5_(
    dashboard,
    `A${detailRow}:F${detailRow}`,
    'تحلیل مرحله‌های تماس'
  );


  dashboard
    .getRange(
      detailRow + 1,
      1,
      1,
      4
    )
    .setValues([
      [
        'مرحله',
        'تعداد تماس',
        'ثبت نام',
        'نرخ تبدیل'
      ]
    ]);


  dashboard
    .getRange(
      detailRow + 2,
      1,
      stageRows.length,
      4
    )
    .setValues(
      stageRows
    );


  dashboardTableV5_(
    dashboard,
    detailRow + 1,
    1,
    stageRows.length + 1,
    4
  );


  // -----------------------------------------------------
  // RESULTS TABLE
  // -----------------------------------------------------

  dashboardSectionV5_(
    dashboard,
    `G${detailRow}:L${detailRow}`,
    'جزئیات نتایج تماس'
  );


  dashboard
    .getRange(
      detailRow + 1,
      7,
      1,
      3
    )
    .setValues([
      [
        'نتیجه',
        'تعداد',
        'سهم'
      ]
    ]);


  if (resultRows.length) {

    dashboard
      .getRange(
        detailRow + 2,
        7,
        resultRows.length,
        3
      )
      .setValues(
        resultRows
      );
  }


  dashboardTableV5_(
    dashboard,
    detailRow + 1,
    7,
    Math.max(
      resultRows.length + 1,
      2
    ),
    3
  );


  // رنگ نتیجه‌ها

  resultRows.forEach(
    (row, index) => {

      const value =
        normalizeStatus_(
          row[0]
        );


      const cell =
        dashboard
          .getRange(
            detailRow +
              2 +
              index,
            7
          );


      if (
        isRegisteredDashboardResult_(
          value
        )
      ) {

        cell
          .setBackground(
            '#DCF4E5'
          )
          .setFontColor(
            '#147A42'
          )
          .setFontWeight(
            'bold'
          );

      } else if (
        isCancelledDashboardResult_(
          value
        )
      ) {

        cell
          .setBackground(
            '#FFE1E1'
          )
          .setFontColor(
            '#C62828'
          )
          .setFontWeight(
            'bold'
          );

      } else if (
        value.indexOf(
          'واریز'
        ) !== -1
      ) {

        cell
          .setBackground(
            '#FFF0C9'
          )
          .setFontColor(
            '#8B6500'
          )
          .setFontWeight(
            'bold'
          );

      } else if (
        value.indexOf(
          'پیگیری'
        ) !== -1
      ) {

        cell
          .setBackground(
            '#DCEEFF'
          )
          .setFontColor(
            '#1769AA'
          )
          .setFontWeight(
            'bold'
          );
      }
    }
  );


  // =====================================================
  // 17) BOTTOM
  // =====================================================

  const infoRow =
    Math.max(
      57,
      detailRow +
        resultRows.length +
        5
    );


  // DATA QUALITY

  dashboardSectionV5_(
    dashboard,
    `A${infoRow}:F${infoRow}`,
    'وضعیت داده‌های زمانی'
  );


  dashboard
    .getRange(
      infoRow + 1,
      1,
      3,
      3
    )
    .setValues([
      [
        'وضعیت',
        'تعداد',
        'توضیح'
      ],

      [
        'دارای زمان ورود',
        hasTimeCount,
        'قابل گزارش زمانی'
      ],

      [
        'بدون زمان ورود',
        noTimeCount,
        'داده قدیمی'
      ]
    ]);


  dashboardTableV5_(
    dashboard,
    infoRow + 1,
    1,
    3,
    3
  );


  // MANAGEMENT SUMMARY

  dashboardSectionV5_(
    dashboard,
    `G${infoRow}:L${infoRow}`,
    'خلاصه مدیریتی'
  );


  dashboard
    .getRange(
      infoRow + 1,
      7,
      6,
      3
    )
    .setValues([
      [
        'شاخص',
        'مقدار',
        'توضیح'
      ],

      [
        'اقدام نشده',
        noActionLeads,
        'تماس گیرنده اول خالی است'
      ],

      [
        'کل تماس‌ها',
        totalContacts,
        'مجموع تماس‌ها در پنج مرحله'
      ],

      [
        'نرخ پیگیری',
        followRate
          .toFixed(1) +
          '%',
        'دارای تماس گیرنده اول'
      ],

      [
        'نرخ تبدیل',
        conversionRate
          .toFixed(1) +
          '%',
        'ثبت نام نسبت به لید اقدام‌شده'
      ],

      [
        'کل نتایج ثبت‌شده',
        resultTotal,
        'تمام نتایج تماس‌ها'
      ]
    ]);


  dashboardTableV5_(
    dashboard,
    infoRow + 1,
    7,
    6,
    3
  );


  // =====================================================
  // HIDE INTERNAL DATA
  // =====================================================

  try {

    if (
      !chartData.isSheetHidden()
    ) {

      chartData.hideSheet();
    }

  } catch (_) {}


  if (
    dashboard.getMaxColumns() >= 13
  ) {

    try {

      dashboard.hideColumns(
        13,
        dashboard.getMaxColumns() -
          12
      );

    } catch (_) {}
  }


  SpreadsheetApp.flush();


  ss.toast(
    'داشبورد همایش آذرماه بروزرسانی شد.',
    'Dashboard',
    4
  );
}


// =========================================================
// MANUAL REFRESH
// =========================================================

function refreshDashboard() {

  SpreadsheetApp.flush();

  Utilities.sleep(
    300
  );

  buildDashboard();

  SpreadsheetApp.flush();
}


// =========================================================
// KPI HELPER
// =========================================================

function dashboardKpiV5_(
  sheet,
  rangeA1,
  title,
  value,
  background
) {

  const range =
    sheet.getRange(
      rangeA1
    );


  range.merge();


  range
    .setValue(
      title +
      '\n' +
      value
    )
    .setWrap(
      true
    )
    .setBackground(
      background
    )
    .setFontColor(
      '#17324D'
    )
    .setFontWeight(
      'bold'
    )
    .setFontSize(
      14
    )
    .setHorizontalAlignment(
      'center'
    )
    .setVerticalAlignment(
      'middle'
    )
    .setBorder(
      true,
      true,
      true,
      true,
      false,
      false,
      '#C7D7E5',
      SpreadsheetApp
        .BorderStyle
        .SOLID_THICK
    );
}


// =========================================================
// SECTION HELPER
// =========================================================

function dashboardSectionV5_(
  sheet,
  rangeA1,
  title
) {

  sheet
    .getRange(
      rangeA1
    )
    .merge()
    .setValue(
      title
    )
    .setBackground(
      '#DCEBFA'
    )
    .setFontColor(
      '#17324D'
    )
    .setFontWeight(
      'bold'
    )
    .setFontSize(
      11
    )
    .setHorizontalAlignment(
      'center'
    )
    .setVerticalAlignment(
      'middle'
    )
    .setBorder(
      true,
      true,
      true,
      true,
      false,
      false,
      '#B7CCE1',
      SpreadsheetApp
        .BorderStyle
        .SOLID_THICK
    );
}


// =========================================================
// TABLE HELPER
// =========================================================

function dashboardTableV5_(
  sheet,
  startRow,
  startCol,
  numRows,
  numCols
) {

  if (
    numRows < 1 ||
    numCols < 1
  ) {
    return;
  }


  const range =
    sheet.getRange(
      startRow,
      startCol,
      numRows,
      numCols
    );


  range
    .setHorizontalAlignment(
      'center'
    )
    .setVerticalAlignment(
      'middle'
    )
    .setBorder(
      true,
      true,
      true,
      true,
      true,
      true,
      '#D1DDE8',
      SpreadsheetApp
        .BorderStyle
        .SOLID
    );


  sheet
    .getRange(
      startRow,
      startCol,
      1,
      numCols
    )
    .setBackground(
      '#EAF2F9'
    )
    .setFontColor(
      '#17324D'
    )
    .setFontWeight(
      'bold'
    );


  for (
    let i = 1;
    i < numRows;
    i++
  ) {

    sheet
      .getRange(
        startRow + i,
        startCol,
        1,
        numCols
      )
      .setBackground(
        i % 2 === 0
          ? '#F7FAFD'
          : '#FFFFFF'
      );
  }
}


// =========================================================
// RESULT HELPERS
// =========================================================

function isRegisteredDashboardResult_(
  result
) {

  const value =
    normalizeStatus_(
      result
    );


  return (
    value === 'ثبت نام شده' ||
    value === 'ثبت‌نام شده' ||
    value === 'ثبت نام شد' ||
    value === 'ثبت‌نام شد'
  );
}


function isCancelledDashboardResult_(
  result
) {

  const value =
    normalizeStatus_(
      result
    );


  return (
    value === 'کنسل' ||
    value === 'لغو' ||
    value === 'لغو شده'
  );
}


// =========================================================
// JALALI REPORT RANGE
// =========================================================

function getJalaliDashboardRange_(
  mode,
  jy,
  jm,
  jd
) {

  let startJ;
  let endJ;


  if (
    mode === 'سالانه'
  ) {

    startJ = {
      jy: jy,
      jm: 1,
      jd: 1
    };


    endJ = {
      jy: jy + 1,
      jm: 1,
      jd: 1
    };


  } else if (
    mode === 'ماهانه'
  ) {

    startJ = {
      jy: jy,
      jm: jm,
      jd: 1
    };


    if (
      jm === 12
    ) {

      endJ = {
        jy: jy + 1,
        jm: 1,
        jd: 1
      };

    } else {

      endJ = {
        jy: jy,
        jm: jm + 1,
        jd: 1
      };
    }


  } else {

    startJ = {
      jy: jy,
      jm: jm,
      jd: jd
    };


    endJ =
      nextJalaliDay_(
        jy,
        jm,
        jd
      );
  }


  const startG =
    toGregorian_(
      startJ.jy,
      startJ.jm,
      startJ.jd
    );


  const endG =
    toGregorian_(
      endJ.jy,
      endJ.jm,
      endJ.jd
    );


  return {

    start:
      new Date(
        startG.gy,
        startG.gm - 1,
        startG.gd,
        0,
        0,
        0,
        0
      ),

    end:
      new Date(
        endG.gy,
        endG.gm - 1,
        endG.gd,
        0,
        0,
        0,
        0
      )
  };
}


// =========================================================
// TREND BUCKETS
// =========================================================

function createJalaliTrendBuckets_(
  mode,
  jy,
  jm
) {

  const buckets = {};


  if (
    mode === 'روزانه'
  ) {

    for (
      let hour = 0;
      hour < 24;
      hour++
    ) {

      const key =
        String(hour)
          .padStart(
            2,
            '0'
          );


      buckets[key] = {

        label:
          key + ':00',

        leads:
          0,

        registered:
          0
      };
    }


    return buckets;
  }


  if (
    mode === 'ماهانه'
  ) {

    const days =
      jalaliMonthLength_(
        jy,
        jm
      );


    for (
      let day = 1;
      day <= days;
      day++
    ) {

      const key =
        String(day)
          .padStart(
            2,
            '0'
          );


      buckets[key] = {

        label:
          key,

        leads:
          0,

        registered:
          0
      };
    }


    return buckets;
  }


  const months =
    getJalaliMonthNames_();


  for (
    let month = 1;
    month <= 12;
    month++
  ) {

    const key =
      String(month)
        .padStart(
          2,
          '0'
        );


    buckets[key] = {

      label:
        months[
          month - 1
        ],

      leads:
        0,

      registered:
        0
    };
  }


  return buckets;
}


// =========================================================
// TREND KEY
// =========================================================

function getJalaliTrendBucketKey_(
  mode,
  date
) {

  if (
    mode === 'روزانه'
  ) {

    return String(
      date.getHours()
    )
      .padStart(
        2,
        '0'
      );
  }


  const j =
    gregorianDateToJalali_(
      date
    );


  if (
    mode === 'ماهانه'
  ) {

    return String(
      j.jd
    )
      .padStart(
        2,
        '0'
      );
  }


  return String(
    j.jm
  )
    .padStart(
      2,
      '0'
    );
}


// =========================================================
// RANGE TEXT
// =========================================================

function getJalaliRangeText_(
  mode,
  jy,
  jm,
  jd
) {

  const months =
    getJalaliMonthNames_();


  if (
    mode === 'سالانه'
  ) {

    return String(
      jy
    );
  }


  if (
    mode === 'ماهانه'
  ) {

    return (
      months[
        jm - 1
      ] +
      ' ' +
      jy
    );
  }


  return formatJalaliDate_(
    jy,
    jm,
    jd
  );
}


// =========================================================
// MONTH NAMES
// =========================================================

function getJalaliMonthNames_() {

  return [

    'فروردین',

    'اردیبهشت',

    'خرداد',

    'تیر',

    'مرداد',

    'شهریور',

    'مهر',

    'آبان',

    'آذر',

    'دی',

    'بهمن',

    'اسفند'
  ];
}


// =========================================================
// DATE FORMAT
// =========================================================

function formatJalaliDate_(
  jy,
  jm,
  jd
) {

  return (
    jy +
    '/' +
    String(jm)
      .padStart(
        2,
        '0'
      ) +
    '/' +
    String(jd)
      .padStart(
        2,
        '0'
      )
  );
}


// =========================================================
// NEXT JALALI DAY
// =========================================================

function nextJalaliDay_(
  jy,
  jm,
  jd
) {

  const length =
    jalaliMonthLength_(
      jy,
      jm
    );


  if (
    jd < length
  ) {

    return {
      jy: jy,
      jm: jm,
      jd: jd + 1
    };
  }


  if (
    jm < 12
  ) {

    return {
      jy: jy,
      jm: jm + 1,
      jd: 1
    };
  }


  return {

    jy: jy + 1,

    jm: 1,

    jd: 1
  };
}


// =========================================================
// MONTH LENGTH
// =========================================================

function jalaliMonthLength_(
  jy,
  jm
) {

  if (
    jm <= 6
  ) {

    return 31;
  }


  if (
    jm <= 11
  ) {

    return 30;
  }


  return isLeapJalaliYear_(
    jy
  )
    ? 30
    : 29;
}


// =========================================================
// JALALI CONVERSION
// =========================================================

function gregorianDateToJalali_(
  date
) {

  return toJalali_(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
}


function toJalali_(
  gy,
  gm,
  gd
) {

  return d2j_(
    g2d_(
      gy,
      gm,
      gd
    )
  );
}


function toGregorian_(
  jy,
  jm,
  jd
) {

  return d2g_(
    j2d_(
      jy,
      jm,
      jd
    )
  );
}


function isLeapJalaliYear_(
  jy
) {

  return jalCal_(
    jy
  ).leap === 0;
}


function jalCal_(
  jy
) {

  const breaks = [

    -61,
    9,
    38,
    199,
    426,
    686,
    756,
    818,
    1111,
    1181,
    1210,
    1635,
    2060,
    2097,
    2192,
    2262,
    2324,
    2394,
    2456,
    3178
  ];


  const bl =
    breaks.length;


  const gy =
    jy + 621;


  let leapJ =
    -14;


  let jp =
    breaks[0];


  let jump =
    0;


  let jm;


  if (
    jy < jp ||
    jy >= breaks[
      bl - 1
    ]
  ) {

    throw new Error(
      'سال شمسی خارج از محدوده پشتیبانی است.'
    );
  }


  for (
    let i = 1;
    i < bl;
    i++
  ) {

    jm =
      breaks[i];


    jump =
      jm - jp;


    if (
      jy < jm
    ) {

      break;
    }


    leapJ +=
      div_(
        jump,
        33
      ) *
      8 +
      div_(
        mod_(
          jump,
          33
        ),
        4
      );


    jp =
      jm;
  }


  let n =
    jy - jp;


  leapJ +=
    div_(
      n,
      33
    ) *
    8 +
    div_(
      mod_(
        n,
        33
      ) + 3,
      4
    );


  if (
    mod_(
      jump,
      33
    ) === 4 &&
    jump - n === 4
  ) {

    leapJ++;
  }


  const leapG =
    div_(
      gy,
      4
    ) -
    div_(
      (
        div_(
          gy,
          100
        ) + 1
      ) *
      3,
      4
    ) -
    150;


  const march =
    20 +
    leapJ -
    leapG;


  if (
    jump - n < 6
  ) {

    n =
      n -
      jump +
      div_(
        jump + 4,
        33
      ) *
      33;
  }


  let leap =
    mod_(
      mod_(
        n + 1,
        33
      ) - 1,
      4
    );


  if (
    leap === -1
  ) {

    leap = 4;
  }


  return {

    leap:
      leap,

    gy:
      gy,

    march:
      march
  };
}


function j2d_(
  jy,
  jm,
  jd
) {

  const r =
    jalCal_(
      jy
    );


  return (
    g2d_(
      r.gy,
      3,
      r.march
    ) +
    (jm - 1) *
    31 -
    div_(
      jm,
      7
    ) *
    (
      jm - 7
    ) +
    jd -
    1
  );
}


function d2j_(
  jdn
) {

  const g =
    d2g_(
      jdn
    );


  let jy =
    g.gy - 621;


  const r =
    jalCal_(
      jy
    );


  const jdn1f =
    g2d_(
      g.gy,
      3,
      r.march
    );


  let k =
    jdn -
    jdn1f;


  let jd;
  let jm;


  if (
    k >= 0
  ) {

    if (
      k <= 185
    ) {

      jm =
        1 +
        div_(
          k,
          31
        );


      jd =
        mod_(
          k,
          31
        ) +
        1;


      return {

        jy:
          jy,

        jm:
          jm,

        jd:
          jd
      };
    }


    k -=
      186;

  } else {

    jy--;


    k +=
      179;


    if (
      r.leap === 1
    ) {

      k++;
    }
  }


  jm =
    7 +
    div_(
      k,
      30
    );


  jd =
    mod_(
      k,
      30
    ) +
    1;


  return {

    jy:
      jy,

    jm:
      jm,

    jd:
      jd
  };
}


function g2d_(
  gy,
  gm,
  gd
) {

  let d =
    div_(
      (
        gy +
        div_(
          gm - 8,
          6
        ) +
        100100
      ) *
      1461,
      4
    ) +
    div_(
      153 *
      mod_(
        gm + 9,
        12
      ) +
      2,
      5
    ) +
    gd -
    34840408;


  d =
    d -
    div_(
      div_(
        gy +
        100100 +
        div_(
          gm - 8,
          6
        ),
        100
      ) *
      3,
      4
    ) +
    752;


  return d;
}


function d2g_(
  jdn
) {

  let j =
    4 *
    jdn +
    139361631;


  j =
    j +
    div_(
      div_(
        4 *
        jdn +
        183187720,
        146097
      ) *
      3,
      4
    ) *
    4 -
    3908;


  const i =
    div_(
      mod_(
        j,
        1461
      ),
      4
    ) *
    5 +
    308;


  const gd =
    div_(
      mod_(
        i,
        153
      ),
      5
    ) +
    1;


  const gm =
    mod_(
      div_(
        i,
        153
      ),
      12
    ) +
    1;


  const gy =
    div_(
      j,
      1461
    ) -
    100100 +
    div_(
      8 - gm,
      6
    );


  return {

    gy:
      gy,

    gm:
      gm,

    gd:
      gd
  };
}


function div_(
  a,
  b
) {

  return Math.trunc(
    a / b
  );
}


function mod_(
  a,
  b
) {

  return (
    a -
    Math.trunc(
      a / b
    ) *
    b
  );
}

function toEnglishDigits_(value) {

  return String(
    value === null ||
    value === undefined
      ? ''
      : value
  )
    // اعداد فارسی
    .replace(
      /[۰-۹]/g,
      digit =>
        '۰۱۲۳۴۵۶۷۸۹'
          .indexOf(
            digit
          )
    )

    // اعداد عربی
    .replace(
      /[٠-٩]/g,
      digit =>
        '٠١٢٣٤٥٦٧٨٩'
          .indexOf(
            digit
          )
    );
}

function refreshDashboard() {
  SpreadsheetApp.flush();
  Utilities.sleep(300);
  buildDashboard();
  SpreadsheetApp.flush();
}
