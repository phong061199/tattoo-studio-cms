# 18. Tattoo Studio & CMS (Tattoo Studio & CMS)

> **Category:** Web · Running · **Languages:** `JavaScript (Node.js)`, `HTML / CSS` · **Runtime:** Node.js · Express 5 · Multer

## Overview
- **EN:** Tattoo Studio web platform built with Node.js, Express 5, and Multer, combining a responsive portfolio storefront with an admin.html console for live content updates.
- **VI:** Website Tattoo Studio (Tatoo) xây dựng với Node.js, Express 5 và Multer, kết hợp giao diện trưng bày tác phẩm ấn tượng với trang quản trị admin.html cập nhật nội dung trực tiếp.

## Preview

![Tattoo Studio & CMS](../../assets/tattoo-studio.png)

## Architecture & Execution Flow

```mermaid
flowchart LR
    A["Visitor"] <-->|"Gallery & Booking Form"| B["Express 5 Server"]
    C["Studio Admin (admin.html)"] -->|"Upload Images (Multer)"| B
    B <-->|"Read / Write"| D["JSON Data Store"]
```

## Key Features & Modules
### English
- Responsive showcase featuring tattoo portfolios, studio artists, reviews, and blog.
- Interactive appointment booking workflow.
- Dedicated admin.html CMS supporting live Multer image uploads and JSON persistence.

### Tiếng Việt
- Trang chủ trưng bày tác phẩm xăm nghệ thuật, giới thiệu artist, đánh giá khách hàng và tin tức.
- Form đặt lịch hẹn trực tuyến và điều hướng trực quan theo dịch vụ.
- Trang quản trị admin.html cho phép upload ảnh trực tiếp (Multer) và chỉnh sửa nội dung lưu JSON.

## Tech Stack
`Node.js`, `Express 5`, `Multer`, `JSON DB`

---
*Part of [Trương Quốc Phong's IT & Automation Portfolio](../../README.md).*
