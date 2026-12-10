# Shakawe API

المرجع يغطّي المسارات الموجودة بالكود. كل الأمثلة بتستخدم `http://localhost:3000`، أو المنفذ المحدّد بـ `PORT`. واجهة Swagger متاحة على [`/api`](http://localhost:3000/api).

بالأمثلة، `<EMPLOYEE_TOKEN>` و`<ADMIN_TOKEN>` هما قيم `accessToken` اللي بترجع من تسجيل الدخول. بدّل الأرقام التجريبية بالـ IDs اللي بترجع من السيرفر. `User.id` هو رقم الحساب، و`Employee.id` هو رقم ملف الموظف. المسارات المحمية بتحتاج هيدر `Authorization: Bearer <TOKEN>`، وطلبات JSON بتحتاج `Content-Type: application/json`.

## ترتيب العمليات

1. **تهيئة النظام.** طبّق migrations قبل الإقلاع. عند التشغيل، الـ seed بيجهّز قسمي `Maintenance` و`Services`، وبيجهّز حساب الإدارة إذا عيّنت `ADMIN_EMAIL` و`ADMIN_PASSWORD`.
2. **تجهيز الحسابات.** الموظف يسجّل عبر `POST /auth/signup`، أو الأدمن يسجّل دخول أولًا ويعمل له حساب عبر `POST /employee`. المساران بينشئوا الحساب والملف معًا. الموظف بعدين بيسجّل دخوله عبر `POST /auth/login`.
3. **اختيار القسم.** الموظف بيجيب `sectionId` من `GET /section`. إذا القسم المطلوب غير موجود، الأدمن بيضيفه عبر `POST /section`.
4. **إرسال الطلب ومتابعته.** الموظف بيعمل `POST /request`، وبيستخدم الرقم الراجع للتعديل أو الحذف طالما الحالة `NEW`. بيشوف طلباته عبر `GET /request/mine`.
5. **معالجة الطلب.** الأدمن بيلاقي الطلب بـ `GET /request` أو `GET /request/:id`، وبيحدّث الحالة والرد عبر `PATCH /request/:id/status`. الموظف بيشوف التحديث من قائمة طلباته. الأدمن بيقدر يطلع التقارير بأي وقت.
6. **الحذف وتسجيل الخروج.** القسم والموظف بينحذفوا من مسارات الإدارة إذا ما عليهم طلبات مرتبطة. `POST /auth/logout` بيلغي التوكن المستخدم بالطلب، وبعده تسجيل دخول جديد بيعطي توكن جديد.

## فحص التطبيق

| المسار | الصلاحية | الرد |
|---|---|---|
| `GET /` | عام | `200` مع النص `Hello World!` |
| `GET /api` | عام | واجهة Swagger |
| `GET /api-json` | عام | وصف OpenAPI بصيغة JSON |
| `GET /api-yaml` | عام | وصف OpenAPI بصيغة YAML |

```json
[
  {
    "method": "GET",
    "path": "/"
  },
  {
    "method": "GET",
    "path": "/api"
  },
  {
    "method": "GET",
    "path": "/api-json"
  },
  {
    "method": "GET",
    "path": "/api-yaml"
  }
]
```

## المصادقة

| المسار | الصلاحية | الاستخدام والرد |
|---|---|---|
| `POST /auth/signup` | عام | `201` مع الحساب وملف الموظف المتداخل. بياخد دور `EMPLOYEE`. |
| `POST /auth/login` | عام | `200` مع `{ "accessToken": "..." }`. التوكن صالح لمدة 30 دقيقة. |
| `GET /auth/me` | مستخدم مسجّل دخول | `200` مع بيانات حساب صاحب التوكن مثل `id` و`email` و`role`. |
| `POST /auth/logout` | مستخدم مسجّل دخول | `204` بدون body. يلغي التوكن المرسل بالهيدر. |

```json
[
  {
    "method": "POST",
    "path": "/auth/signup",
    "headers": {
      "Content-Type": "application/json"
    },
    "body": {
      "firstname": "Ahmad",
      "lastname": "Saleh",
      "email": "ahmad@example.com",
      "password": "DemoPass!123"
    }
  },
  {
    "method": "POST",
    "path": "/auth/login",
    "headers": {
      "Content-Type": "application/json"
    },
    "body": {
      "email": "ahmad@example.com",
      "password": "DemoPass!123"
    }
  },
  {
    "method": "GET",
    "path": "/auth/me",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "POST",
    "path": "/auth/logout",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  }
]
```

لتسجيل دخول الأدمن استخدم نفس مثال `/auth/login` مع بيانات حساب الإدارة. أسماء التسجيل تُرسل بصيغة `firstname` و`lastname`، وبتظهر بالرد بصيغة `firstName` و`lastName` داخل `employee`.

## حسابات المستخدمين

| المسار | الصلاحية | الاستخدام والرد |
|---|---|---|
| `GET /user` | أدمن | `200` مع قائمة الحسابات. |
| `GET /user/:id` | صاحب الحساب | `200` مع الحساب. استخدم `User.id` من `/auth/me`. |
| `PATCH /user/:id` | صاحب الحساب | `200` مع الحساب المحدّث. بيقبل `email` أو `password` أو الاثنين. حد الإيميل بهالمسار 20 حرفًا. |

```json
[
  {
    "method": "GET",
    "path": "/user",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/user/7",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "PATCH",
    "path": "/user/7",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "email": "ali@example.com"
    }
  }
]
```

## ملفات الموظفين

| المسار | الصلاحية | الاستخدام والرد |
|---|---|---|
| `POST /employee` | أدمن | `201` مع الحساب الجديد وملف الموظف. نفس حقول التسجيل. |
| `GET /employee` | أدمن | `200` مع قائمة ملفات الموظفين. |
| `GET /employee/me` | صاحب ملف موظف | `200` مع الملف المرتبط بالتوكن. |
| `GET /employee/:id` | أدمن | `200` مع ملف الموظف المحدّد بـ `Employee.id`. |
| `PATCH /employee/me` | صاحب ملف موظف | `200` مع الملف المحدّث. |
| `PATCH /employee/:id` | أدمن | `200` مع الملف المحدّث. الأدمن بيقدر يغيّر كلمة سر الموظف كمان. |
| `DELETE /employee/:id` | أدمن | `204` عند حذف الملف وحساب الدخول سوا. `409` إذا في طلبات مرتبطة بالموظف. |

مسارات تعديل الملف بتقبل الحقول الاختيارية `firstname` و`lastname` و`email` و`password`. رد الملف بيتضمّن بيانات الحساب مثل الإيميل والدور داخل `user`.

```json
[
  {
    "method": "POST",
    "path": "/employee",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "firstname": "Lina",
      "lastname": "Ahmad",
      "email": "lina@example.com",
      "password": "DemoPass!456"
    }
  },
  {
    "method": "GET",
    "path": "/employee",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/employee/me",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/employee/12",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "PATCH",
    "path": "/employee/me",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "firstname": "Ahmad"
    }
  },
  {
    "method": "PATCH",
    "path": "/employee/12",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "lastname": "Saleh",
      "password": "NewDemoPass!456"
    }
  },
  {
    "method": "DELETE",
    "path": "/employee/12",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  }
]
```

## الأقسام

| المسار | الصلاحية | الاستخدام والرد |
|---|---|---|
| `POST /section` | أدمن | `201` مع القسم الجديد. الاسم فريد وطوله من 3 إلى 20 حرفًا. |
| `GET /section` | مستخدم مسجّل دخول | `200` مع قائمة الأقسام. |
| `GET /section/:id` | مستخدم مسجّل دخول | `200` مع القسم. |
| `PATCH /section/:id` | أدمن | `200` مع القسم بعد تحديث الاسم. |
| `DELETE /section/:id` | أدمن | `204` إذا انحذف القسم، و`409` إذا مرتبط بشكوى أو اقتراح. |

```json
[
  {
    "method": "POST",
    "path": "/section",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "name": "Facilities"
    }
  },
  {
    "method": "GET",
    "path": "/section",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/section/4",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "PATCH",
    "path": "/section/4",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "name": "Building Services"
    }
  },
  {
    "method": "DELETE",
    "path": "/section/4",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  }
]
```

حذف قسم افتراضي مثل `Maintenance` وهو فاضي ممكن ينجح، والـ seed بيرجع ينشئه عند الإقلاع التالي.

## الشكاوى والاقتراحات

كل طلب إله نوع `COMPLAINT` أو `SUGGESTION`، وحالة `NEW` أو `IN_PROGRESS` أو `RESOLVED`. عند الإنشاء، الحالة بتبدأ `NEW` وصاحب الطلب بيتحدّد من التوكن.

| المسار | الصلاحية | الاستخدام والرد |
|---|---|---|
| `POST /request` | موظف | `201` مع الطلب. الحقول المطلوبة `title` و`type` و`details` و`sectionId`. |
| `GET /request` | أدمن | `200` مع صفحة من طلبات كل الموظفين. |
| `GET /request/mine` | موظف | `200` مع صفحة من طلبات صاحب التوكن، وفيها الحالة وردّ الإدارة. |
| `GET /request/:id` | أدمن | `200` مع الطلب المحدّد. |
| `PATCH /request/:id` | الموظف صاحب الطلب | `200` مع الطلب المحدّث إذا حالته `NEW`. ابعت أي حقل بدك تعدّله من حقول الإنشاء. |
| `PATCH /request/:id/status` | أدمن | `200` مع الطلب المحدّث. ابعت `status` و`adminResponse` مع بعض. |
| `DELETE /request/:id` | الموظف صاحب الطلب | `204` إذا انحذف طلب بحالة `NEW`. |
| `GET /request/complaints-reports` | أدمن | `200` مع أعداد الشكاوى حسب الحالة والقسم. |
| `GET /request/suggestions-reports` | أدمن | `200` مع أعداد الاقتراحات حسب الحالة والقسم. |

```json
[
  {
    "method": "POST",
    "path": "/request",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "title": "Broken office light",
      "type": "COMPLAINT",
      "details": "The light above desk 12 has stopped working.",
      "sectionId": 1
    }
  },
  {
    "method": "GET",
    "path": "/request?title=light&sectionName=Maintenance&type=COMPLAINT&status=NEW&page=1&limit=10",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/request/mine?type=COMPLAINT&page=1&limit=10",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/request/3",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "PATCH",
    "path": "/request/3",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "details": "The light above desk 12 still needs replacement."
    }
  },
  {
    "method": "PATCH",
    "path": "/request/3/status",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>",
      "Content-Type": "application/json"
    },
    "body": {
      "status": "IN_PROGRESS",
      "adminResponse": "Maintenance will inspect it today."
    }
  },
  {
    "method": "DELETE",
    "path": "/request/5",
    "headers": {
      "Authorization": "Bearer <EMPLOYEE_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/request/complaints-reports",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  },
  {
    "method": "GET",
    "path": "/request/suggestions-reports",
    "headers": {
      "Authorization": "Bearer <ADMIN_TOKEN>"
    }
  }
]
```

بمثال الحذف، رقم `5` بيمثّل طلبًا آخر لصاحب التوكن ولسه بحالة `NEW`. الطلب رقم `3` بالمثال صار `IN_PROGRESS`، فمحاولة تعديله أو حذفه من الموظف بترجع `409`.

### البحث والفلترة والصفحات

نفس المعاملات متاحة بقائمتَي الإدارة والموظف:

| المعامل | السلوك |
|---|---|
| `title` | يبحث عن جزء من العنوان بغض النظر عن حالة الأحرف. |
| `sectionName` | يبحث عن جزء من اسم القسم بغض النظر عن حالة الأحرف. |
| `type` | يطابق نوع الطلب. |
| `status` | يطابق حالة الطلب. |
| `page` | رقم الصفحة، يبدأ من 1. الافتراضي 1. |
| `limit` | حجم الصفحة من 1 إلى 100. الافتراضي 10. |

الفلاتر بتتطبّق سوا، والقائمة مرتّبة حسب `id` تصاعديًا. الرد الحالي للقائمتين مصفوفة من عناصر الصفحة. في القائمة الخاصة بالموظف، البحث والفلترة بيضلّوا ضمن طلباته.

### شكل التقارير

التقريرين بيرجعوا `byStatus` و`bySection`. كل تقرير بيعدّ النوع الخاص فيه وبيظهر الحالات والأقسام اللي عدد طلباتها صفر.

```json
{
  "byStatus": [
    { "status": "NEW", "count": 2 },
    { "status": "IN_PROGRESS", "count": 1 },
    { "status": "RESOLVED", "count": 0 }
  ],
  "bySection": [
    { "sectionId": 1, "sectionName": "Maintenance", "count": 3 },
    { "sectionId": 2, "sectionName": "Services", "count": 0 }
  ]
}
```

## ردود الأخطاء الشائعة

| الرد | مثال |
|---|---|
| `400 Bad Request` | نوع طلب غير صالح، إيميل بصيغة غلط، أو `page=0`. |
| `401 Unauthorized` | توكن غايب أو منتهي أو ملغى، أو بيانات دخول غلط. |
| `403 Forbidden` | موظف حاول يستدعي مسار أدمن، أو مستخدم حاول يعدّل حساب شخص تاني على `/user/:id`. |
| `404 Not Found` | سجل مطلوب غير موجود، أو الموظف حاول يعدّل أو يحذف طلب تابع لحساب تاني. |
| `409 Conflict` | إيميل أو اسم قسم مكرّر، أو حذف قسم أو موظف مرتبط بطلبات، أو تعديل أو حذف طلب خرج من حالة `NEW`. |
