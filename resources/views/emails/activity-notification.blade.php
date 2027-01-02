<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $subjectLine }}</title>
</head>
<body style="margin:0;padding:24px;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#111;">
    <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #ddd;padding:28px;">
        <h1 style="margin:0 0 8px;font-size:20px;letter-spacing:-0.02em;">{{ $subjectLine }}</h1>
        <p style="margin:0 0 20px;font-size:12px;color:#666;">{{ \App\Models\Setting::get('site_name', config('app.name', 'Laravel')) }} — store activity notification</p>
        <pre style="margin:0;white-space:pre-wrap;word-wrap:break-word;font:13px/1.7 Arial,Helvetica,sans-serif;color:#111;">{{ $body }}</pre>
    </div>
</body>
</html>
