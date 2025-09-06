# PDF Tools - Deployment Guide

A simple and user-friendly web application for PDF manipulation with two main features:
- **Image to PDF Converter**: Convert JPG, PNG, JPEG, and BMP images to PDF
- **PDF Merger**: Combine multiple PDF files into a single document

## Features

- ✅ Drag & drop file upload interface
- ✅ Client-side processing for complete privacy and security
- ✅ No server uploads - all processing happens in your browser
- ✅ Modern responsive design with dark/light mode support
- ✅ Real-time progress indicators
- ✅ File preview with reordering options
- ✅ Customizable conversion options (page size, quality)
- ✅ Configurable merge settings (bookmarks, metadata)

## Deployment Instructions

### Prerequisites
- Node.js 18+ installed on your server
- npm or yarn package manager

### Quick Deployment

1. **Upload Files**: Copy all project files to your server
2. **Install Dependencies**: 
   ```bash
   npm install
   ```
3. **Build the Application**:
   ```bash
   npm run build
   ```
4. **Start the Server**:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:5000`

### Production Deployment

#### Option 1: Node.js Server
```bash
# Build the application
npm run build

# Start the production server
NODE_ENV=production npm start
```

#### Option 2: Static File Hosting (Recommended)
Since this app works entirely client-side, you can host just the static files:

1. Build the application: `npm run build`
2. Upload the contents of `dist/public/` to any static hosting service:
   - Netlify
   - Vercel
   - GitHub Pages
   - AWS S3 + CloudFront
   - Any web server

#### Option 3: Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment Variables

No environment variables required - the app works completely client-side!

### File Structure After Build

```
dist/
├── public/           # Static frontend files (can be hosted anywhere)
│   ├── index.html
│   ├── assets/
│   │   ├── index-*.css
│   │   └── index-*.js
└── index.js         # Node.js server (optional)
```

### Server Configuration

If using a reverse proxy (nginx, Apache), make sure to:
1. Serve static files from `dist/public/`
2. Forward API requests to the Node.js server (if using)
3. Configure proper MIME types for PDF files

Example nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /path/to/dist/public;
        try_files $uri $uri/ /index.html;
    }
    
    # Optional: If using Node.js backend
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Performance Optimization

The built application includes:
- ✅ Minified JavaScript and CSS
- ✅ Optimized assets
- ✅ Tree-shaken dependencies
- ✅ Gzip compression ready

### Browser Support

- Chrome/Edge: 88+
- Firefox: 85+
- Safari: 14+

### Security

- All PDF processing happens client-side
- No files are uploaded to servers
- No data storage or cookies used
- HTTPS recommended for production

### Troubleshooting

1. **Build Issues**: Make sure Node.js 18+ is installed
2. **Memory Issues**: The app processes large files in browser memory
3. **File Size Limits**: Default limits are 10MB for images, 50MB for PDFs
4. **Browser Compatibility**: Use modern browsers with full ES6+ support

### Support

For issues or questions, check the browser console for error messages.