const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const port = Number(process.env.PORT || process.env.UPLOADER_PORT || 3000);
const uploadDir = resolveUploadDir(process.argv.slice(2));
const publicDir = __dirname;
const staticDir = path.join(__dirname, 'static');

ensureDirectory(uploadDir);

const storage = multer.diskStorage({
	destination: (request, file, callback) => {
		callback(null, uploadDir);
	},
	filename: (request, file, callback) => {
		callback(null, createSafeFilename(file.originalname));
	},
});

const upload = multer({
	storage,
	limits: {
		files: 50,
		fileSize: 5 * 1024 * 1024 * 1024,
	},
});

app.use('/static', express.static(staticDir));

app.get('/api/config', (request, response) => {
	response.json({
		port,
		uploadDir,
	});
});

app.get('/', (request, response) => {
	response.sendFile(path.join(publicDir, 'index.html'));
});

app.post('/upload', upload.array('files', 50), (request, response) => {
	const files = request.files || [];

	if (!files.length) {
		response.status(400).json({ error: 'Nenhum arquivo foi recebido.' });
		return;
	}

	response.json({
		ok: true,
		saved: files.map(file => ({
			originalName: file.originalname,
			filename: file.filename,
			size: file.size,
		})),
		uploadDir,
	});
});

app.use((error, request, response, next) => {
	if (error instanceof multer.MulterError) {
		response.status(400).json({ error: error.message });
		return;
	}

	if (error) {
		response.status(500).json({ error: error.message || 'Erro inesperado no servidor.' });
		return;
	}

	next();
});

app.listen(port, '0.0.0.0', () => {
	console.log(`GER Uploader rodando em http://0.0.0.0:${port}`);
	console.log(`Arquivos serão salvos em: ${uploadDir}`);
});

function resolveUploadDir(args) {
	const flagValue =
		readFlagValue(args, '--dest') ||
		readFlagValue(args, '--upload-dir') ||
		readFlagValue(args, '--dir');
	const directPath = args.find(arg => !arg.startsWith('-'));
	const rawPath =
		flagValue || directPath || process.env.UPLOADER_DEST || path.join(__dirname, 'uploads');
	return path.resolve(rawPath);
}

function readFlagValue(args, flagName) {
	const flagIndex = args.indexOf(flagName);
	if (flagIndex === -1) {
		return null;
	}

	const value = args[flagIndex + 1];
	if (!value || value.startsWith('-')) {
		return null;
	}

	return value;
}

function ensureDirectory(directoryPath) {
	fs.mkdirSync(directoryPath, { recursive: true });
}

function createSafeFilename(originalName) {
	const parsed = path.parse(originalName || 'arquivo');
	const baseName = sanitizePart(parsed.name || 'arquivo');
	const extension = sanitizePart(parsed.ext || '');
	const timestamp = Date.now();
	const random = Math.random().toString(36).slice(2, 8);
	return `${baseName}_${timestamp}_${random}${extension}`;
}

function sanitizePart(value) {
	return (
		String(value)
			.normalize('NFKD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/[^a-zA-Z0-9._-]+/g, '_')
			.replace(/_+/g, '_')
			.replace(/^_+|_+$/g, '') || 'arquivo'
	);
}
