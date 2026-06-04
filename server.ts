import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

dotenv.config();

const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || 'https://dhtwezltxtqdkrreusyh.supabase.co').trim();
const SUPABASE_ANON_KEY = (process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_SaDKnLCA2Mx1Z6A8KkrFDw_YEXO4ZB2').trim();

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Generate a safe transient cryptographic secret for this server run session
  const SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

  // Set up uploads directory
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Body parser limit increased to support larger PDF uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Custom route for GET requests to PDFs to make them publicly read allowed, served with clean headers
  app.get('/uploads/:filename', (req, res, next) => {
    try {
      const filename = req.params.filename;
      const filepath = path.join(uploadsDir, filename);
      if (fs.existsSync(filepath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.removeHeader('X-Frame-Options');
        return res.sendFile(filepath);
      }
      next();
    } catch (err: any) {
      return res.status(500).send('Error serving file: ' + err.message);
    }
  });

  // Keep static fallback as a fallback, but we will mostly route via secure-resource
  app.use('/uploads', express.static(uploadsDir));

  // --- API Routes ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Handle Admin secure reply/newsletter relay transmission
  app.post('/api/send-reply', async (req, res) => {
    try {
      const { email, subject, body } = req.body;
      if (!email || !subject || !body) {
        return res.status(400).json({ error: 'Missing required parameters: email, subject, or body' });
      }

      // Simple email validation matching spec
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Failed transmission verification: Invalid recipient email syntax.' });
      }

      const smtpHost = process.env.SMTP_HOST || '';
      const smtpPortStr = process.env.SMTP_PORT || '587';
      const smtpSecure = process.env.SMTP_SECURE === 'true';
      const smtpUser = process.env.SMTP_USER || '';
      const smtpPass = process.env.SMTP_PASS || '';
      const smtpFromName = process.env.SMTP_FROM_NAME || 'Dr. Ashwin Singh Chouhan';
      const smtpFromEmail = process.env.SMTP_FROM_EMAIL || smtpUser;

      if (!smtpHost || !smtpUser || !smtpPass) {
        console.warn('SMTP Environment variables are not fully configured. Missing host, user, or pass.');
        return res.status(400).json({
          error: 'SMTP integration is not fully configured on the server. Please define SMTP_HOST, SMTP_USER, and SMTP_PASS in the environment/secrets panel.'
        });
      }

      const smtpPort = parseInt(smtpPortStr, 10);

      // Output SMTP connection debug info safely to server logs (hiding passwords)
      console.log(`\n================== SECURE SMTP DISPATCH RELAY ==================`);
      console.log(`Host: ${smtpHost}:${smtpPort} (Secure: ${smtpSecure})`);
      console.log(`User: ${smtpUser}`);
      console.log(`From Email: ${smtpFromEmail}`);
      console.log(`To Recipient: ${email}`);
      console.log(`Subject: ${subject}`);
      console.log(`================================================================\n`);

      // Create a nodemailer transporter
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass
        },
        connectionTimeout: 10000,
        greetingTimeout: 15000,
        socketTimeout: 20000
      });

      // HTML body with neat container styling
      const emailHtml = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
          <div style="border-bottom: 2px solid #38bdf8; padding-bottom: 15px; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 18px; color: #0f172a; font-weight: 700;">${smtpFromName}</h2>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b;">Response / Correspondence Despatched</p>
          </div>
          <div style="font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${body}</div>
          <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #94a3b8; text-align: center;">
            <p style="margin: 0;">This email is sent on behalf of ${smtpFromName}.</p>
            <p style="margin: 4px 0 0 0;">Please keep this thread intact for reference.</p>
          </div>
        </div>
      `;

      // Text fallback from html to plain text
      const plainText = body.replace(/<[^>]*>/g, '');

      // Send the actual email
      await transporter.sendMail({
        from: `"${smtpFromName}" <${smtpFromEmail}>`,
        to: email,
        subject: subject,
        text: plainText,
        html: emailHtml
      });

      // Return instant dispatch signal
      return res.json({ 
        success: true, 
        message: 'Reply sent successfully.',
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('SMTP core dispatch exception:', error);
      return res.status(500).json({ error: 'SMTP sending failed: ' + (error.message || 'Unknown network error') });
    }
  });

  // Handle PDF Upload (accepts base64 document)
  app.post('/api/upload-pdf', async (req, res) => {
    try {
      const { fileName, fileData } = req.body;
      if (!fileName || !fileData) {
        return res.status(400).json({ error: 'Missing fileName or fileData' });
      }

      // Extract raw base64 string robustly by splitting after any base64 metadata headers
      let base64Data = fileData.trim();
      if (base64Data.includes(';base64,')) {
        base64Data = base64Data.split(';base64,')[1];
      } else if (base64Data.includes(',')) {
        base64Data = base64Data.split(',')[1];
      }

      const buffer = Buffer.from(base64Data, 'base64');
      const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

      let publicUrl = '';
      let isSupabaseUploaded = false;

      try {
        // Option A: Try uploading to Supabase Storage Bucket first
        const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
          .from('pdfs')
          .upload(safeName, buffer, {
            contentType: 'application/pdf',
            upsert: true
          });

        if (uploadError) {
          console.warn('Supabase storage upload failed, bucket might need creation. Details:', uploadError.message);
        } else {
          // Success! Retrieve the public URL
          const { data: urlData } = supabaseAdmin.storage.from('pdfs').getPublicUrl(safeName);
          publicUrl = urlData.publicUrl;
          isSupabaseUploaded = true;
          console.log(`Successfully uploaded PDF "${fileName}" to Supabase Storage Bucket 'pdfs':`, publicUrl);
        }
      } catch (sbErr: any) {
        console.warn('Supabase Storage Upload exception, falling back to local file system:', sbErr.message || sbErr);
      }

      // Fallback: If Supabase upload failed, write to local uploads folder as the robust fail-safe mechanism
      if (!isSupabaseUploaded) {
        const filePath = path.join(uploadsDir, safeName);
        fs.writeFileSync(filePath, buffer);
        try {
          fs.chmodSync(filePath, 0o644);
        } catch (chmodErr) {
          console.warn('Failed to set permissions on file:', chmodErr);
        }

        publicUrl = `/uploads/${safeName}`;
        console.log(`Saved PDF "${fileName}" locally as fallback:`, publicUrl);
      }

      res.json({
        url: publicUrl,
        fileName: `${fileName}`
      });
    } catch (error: any) {
      console.error('Upload Error:', error);
      res.status(500).json({ error: error.message || 'File write failed' });
    }
  });

  // Dynamic API route to sign access URLs with automatic 30-minute token windows
  app.post('/api/sign-url', (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: 'URL parameter is required.' });
      }

      const expires = Date.now() + 30 * 60 * 1000; // 30 minutes
      const hmac = crypto.createHmac('sha256', SIGNING_SECRET);

      if (url.startsWith('/uploads/')) {
        const filename = url.replace('/uploads/', '');
        hmac.update(`file:${filename}:${expires}`);
        const signature = hmac.digest('hex');
        const signedUrl = `/api/secure-resource?file=${encodeURIComponent(filename)}&expires=${expires}&signature=${signature}`;
        return res.json({ signedUrl });
      } else {
        hmac.update(`remote:${url}:${expires}`);
        const signature = hmac.digest('hex');
        const signedUrl = `/api/secure-resource?remoteUrl=${encodeURIComponent(url)}&expires=${expires}&signature=${signature}`;
        return res.json({ signedUrl });
      }
    } catch (error: any) {
      console.error('Sign URL Error:', error);
      res.status(500).json({ error: 'Unable to sign resource link: ' + error.message });
    }
  });

  // Secure dynamic resource-loader endpoint that serves verified files or streams PDFs
  app.get('/api/secure-resource', (req, res) => {
    try {
      const { file, remoteUrl, expires, signature, download } = req.query as {
        file?: string;
        remoteUrl?: string;
        expires?: string;
        signature?: string;
        download?: string;
      };

      if (!expires || !signature) {
        return res.status(401).send('Unauthorized: Missing security token parameters.');
      }

      const expiryTime = parseInt(expires, 10);
      if (isNaN(expiryTime) || Date.now() > expiryTime) {
        return res.status(403).send('Expired: The authorized access window on this URL has expired. Please refresh the page to obtain a secure transient link.');
      }

      const hmac = crypto.createHmac('sha256', SIGNING_SECRET);

      if (file) {
        hmac.update(`file:${file}:${expires}`);
        const expectedSignature = hmac.digest('hex');

        const isSignatureValid = crypto.timingSafeEqual(
          Buffer.from(signature, 'hex'),
          Buffer.from(expectedSignature, 'hex')
        );

        if (!isSignatureValid) {
          return res.status(403).send('Forbidden: Invalid security token signature signature validation failed.');
        }

        const filepath = path.join(uploadsDir, file);
        if (!fs.existsSync(filepath)) {
          return res.status(404).send('Not Found: The requested PDF resource does not exist on the server.');
        }

        if (download === 'true') {
          const originalName = file.substring(file.indexOf('_') + 1);
          return res.download(filepath, originalName);
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.removeHeader('X-Frame-Options');
        return res.sendFile(filepath);

      } else if (remoteUrl) {
        hmac.update(`remote:${remoteUrl}:${expires}`);
        const expectedSignature = hmac.digest('hex');

        const isSignatureValid = crypto.timingSafeEqual(
          Buffer.from(signature, 'hex'),
          Buffer.from(expectedSignature, 'hex')
        );

        if (!isSignatureValid) {
          return res.status(403).send('Forbidden: Invalid security token signature signature validation failed.');
        }

        // Redirect to external resources verified via Check Link.
        return res.redirect(remoteUrl);
      }

      return res.status(400).send('Invalid Secure Resource Query.');
    } catch (err: any) {
      console.error('Secure Resource Error:', err);
      return res.status(500).send('Server Error: ' + err.message);
    }
  });

  // Validate reference connection link
  app.post('/api/check-link', async (req, res) => {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ valid: false, error: 'URL is required' });
    }

    try {
      // Direct local file check for uploads to prevent domain circular lookup failures
      if (typeof url === 'string' && url.includes('/uploads/')) {
        const filename = url.split('/uploads/')[1];
        const filepath = path.join(uploadsDir, filename);
        if (fs.existsSync(filepath)) {
          return res.json({ valid: true });
        } else {
          return res.json({ valid: false, error: 'Local file resource does not exist on disk.' });
        }
      }

      // Proactive trust validation for verified major cloud platforms
      const stringUrl = String(url).trim().toLowerCase();
      const isCloudPlatform = stringUrl.includes('drive.google.com') || 
                              stringUrl.includes('google.com/uc') || 
                              stringUrl.includes('dropbox.com') || 
                              stringUrl.includes('onedrive.live.com') ||
                              stringUrl.includes('1drv.ms') ||
                              stringUrl.includes('supabase.co') ||
                              stringUrl.includes('box.com');
                              
      if (isCloudPlatform) {
        if (stringUrl.startsWith('http://') || stringUrl.startsWith('https://') || stringUrl.includes('.')) {
          return res.json({ valid: true });
        }
      }

      const targetUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
      
      // Perform a check request with a 5-second timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(targetUrl, { 
          method: 'HEAD',
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          return res.json({ valid: true });
        }
      } catch (headErr) {
        // Fallback if HEAD is rejected by the server
      }

      // Retry with GET
      const getController = new AbortController();
      const getTimeout = setTimeout(() => getController.abort(), 5000);
      const getResponse = await fetch(targetUrl, { 
        method: 'GET',
        signal: getController.signal
      });
      clearTimeout(getTimeout);

      if (getResponse.ok) {
        return res.json({ valid: true });
      }

      return res.json({ valid: false, error: `Target server returned status: ${getResponse.status}` });
    } catch (error: any) {
      return res.json({ 
        valid: false, 
        error: error.name === 'AbortError' ? 'Connection check timed out.' : (error.message || 'Unable to establish link check.')
      });
    }
  });

  // --- Vite Dev Server Middleware or Production Static Page Fallback ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JN VU Server Service] Live at http://0.0.0.0:${PORT}`);
  });
}

startServer();
