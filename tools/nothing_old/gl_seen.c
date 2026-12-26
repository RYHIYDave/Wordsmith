/* WHICH PICTURES ARE EVER DRAWN, seen from outside the game (godot/scripts/check_nothing_old.gd; tools/nothing_old/run.sh). Laid before the engine with
 * LD_PRELOAD, it stands between it and the graphics library: at every draw call the pictures bound for it are marked in a file both can read
 * (GL_SEEN=<file>): N bytes "drawn", then N numbers of four bytes, how large each picture is on the card. GL_SEEN_DRAW=0: the calls are marked and let go
 * of, nothing is painted (a walk goes several times as fast). GL_FILES=<file>: the name of every file the game opens to read is added to it, a line each
 * (its pictures by the names their imports have). The game knows nothing of it, and nothing of it is in the game.
 *   cc -O2 -shared -fPIC -o gl_seen.so gl_seen.c -ldl */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <unistd.h>

#define N (1 << 18)
#define UNITS 64
typedef unsigned int GLuint, GLenum;
typedef int GLint, GLsizei;

static uint8_t *seen;
static uint32_t *size_of;
static int paint = 1;
static __thread int unit = 0;
static __thread GLuint bound[UNITS];

typedef void *(*sym_t)(void *, const char *);
static void *real_dlsym(void *h, const char *n) {
	static sym_t f;
	if (!f) {
		f = (sym_t)dlvsym(RTLD_NEXT, "dlsym", "GLIBC_2.2.5");
		if (!f)
			f = (sym_t)dlvsym(RTLD_NEXT, "dlsym", "GLIBC_2.34");
	}
	return f(h, n);
}

__attribute__((constructor)) static void begin(void) {
	const char *p = getenv("GL_SEEN");
	const char *d = getenv("GL_SEEN_DRAW");
	paint = !(d && d[0] == '0');
	size_t all = N + 4 * (size_t)N;
	if (!p)
		return;
	int fd = open(p, O_RDWR | O_CREAT, 0644);
	if (fd < 0 || ftruncate(fd, all) != 0)
		return;
	uint8_t *m = mmap(0, all, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);
	close(fd);
	if (m == MAP_FAILED)
		return;
	seen = m;
	size_of = (uint32_t *)(m + N);
}

static void mark(void) {
	if (seen)
		for (int i = 0; i < UNITS; i++)
			if (bound[i] && bound[i] < N)
				seen[bound[i]] = 1;
}

/* (a picture bound to be filled or read back is not bound to be drawn) */
static void not_drawn(void) { bound[unit] = 0; }

static int bytes_of(GLint f) {
	switch (f) {
		case 0x8229: case 0x1903: case 0x1909: case 0x1906: return 1;
		case 0x822B: case 0x190A: case 0x8227: return 2;
		case 0x8051: case 0x1907: return 3;
		case 0x881A: return 8;
		case 0x8814: return 16;
	}
	return 4;
}

#define REAL(ret, name, ...) typedef ret (*name##_t)(__VA_ARGS__); static name##_t r_##name; static ret w_##name(__VA_ARGS__)

REAL(void, glActiveTexture, GLenum t) { unit = (int)(t - 0x84C0) & (UNITS - 1); r_glActiveTexture(t); }
REAL(void, glBindTexture, GLenum t, GLuint id) { bound[unit] = id; r_glBindTexture(t, id); }
REAL(void, glDeleteTextures, GLsizei n, const GLuint *ids) {
	for (int i = 0; i < n; i++) {
		if (seen && ids[i] < N) { seen[ids[i]] = 0; size_of[ids[i]] = 0; }
		for (int u = 0; u < UNITS; u++) if (bound[u] == ids[i]) bound[u] = 0;
	}
	r_glDeleteTextures(n, ids);
}
REAL(void, glTexImage2D, GLenum t, GLint l, GLint f, GLsizei w, GLsizei h, GLint b, GLenum fo, GLenum ty, const void *d) {
	GLuint id = bound[unit];
	if (size_of && id < N && id && l == 0) size_of[id] = (uint32_t)(w * h * bytes_of(f));
	r_glTexImage2D(t, l, f, w, h, b, fo, ty, d);
	if (d) not_drawn();
}
REAL(void, glTexSubImage2D, GLenum t, GLint l, GLint x, GLint y, GLsizei w, GLsizei h, GLenum fo, GLenum ty, const void *d) { r_glTexSubImage2D(t, l, x, y, w, h, fo, ty, d); not_drawn(); }
REAL(void, glCompressedTexImage2D, GLenum t, GLint l, GLenum f, GLsizei w, GLsizei h, GLint b, GLsizei n, const void *d) {
	GLuint id = bound[unit];
	if (size_of && id < N && id && l == 0) size_of[id] = (uint32_t)n;
	r_glCompressedTexImage2D(t, l, f, w, h, b, n, d);
	not_drawn();
}
REAL(void, glGetTexImage, GLenum t, GLint l, GLenum f, GLenum ty, void *d) { r_glGetTexImage(t, l, f, ty, d); not_drawn(); }
REAL(void, glDrawArrays, GLenum m, GLint a, GLsizei n) { mark(); if (paint) r_glDrawArrays(m, a, n); }
REAL(void, glDrawElements, GLenum m, GLsizei n, GLenum t, const void *i) { mark(); if (paint) r_glDrawElements(m, n, t, i); }
REAL(void, glDrawArraysInstanced, GLenum m, GLint a, GLsizei n, GLsizei c) { mark(); if (paint) r_glDrawArraysInstanced(m, a, n, c); }
REAL(void, glDrawElementsInstanced, GLenum m, GLsizei n, GLenum t, const void *i, GLsizei c) { mark(); if (paint) r_glDrawElementsInstanced(m, n, t, i, c); }

static void *mine(const char *n, void *real) {
	if (!real || !n)
		return real;
#define IS(name) if (!strcmp(n, #name)) { r_##name = (name##_t)real; return (void *)w_##name; }
	IS(glActiveTexture) IS(glBindTexture) IS(glDeleteTextures) IS(glTexImage2D) IS(glTexSubImage2D) IS(glCompressedTexImage2D) IS(glGetTexImage)
	IS(glDrawArrays) IS(glDrawElements) IS(glDrawArraysInstanced) IS(glDrawElementsInstanced)
	return real;
}

static int files = -1;
static void opened(const char *p, const char *how) {
	static __thread int in = 0;
	if (files == -1) {
		const char *f = getenv("GL_FILES");
		files = f ? open(f, O_WRONLY | O_CREAT | O_APPEND, 0644) : -2;
	}
	if (files < 0 || in || !p || !how || how[0] != 'r')
		return;
	in = 1;
	char line[1200];
	int n = snprintf(line, sizeof line, "%s\n", p);
	if (n > 0 && n < (int)sizeof line && write(files, line, n) < 0) files = -2;
	in = 0;
}
typedef FILE *(*fopen_t)(const char *, const char *);
FILE *fopen(const char *p, const char *how) {
	static fopen_t f;
	if (!f) f = (fopen_t)real_dlsym(RTLD_NEXT, "fopen");
	FILE *r = f(p, how);
	if (r) opened(p, how);
	return r;
}
FILE *fopen64(const char *p, const char *how) {
	static fopen_t f;
	if (!f) f = (fopen_t)real_dlsym(RTLD_NEXT, "fopen64");
	FILE *r = f(p, how);
	if (r) opened(p, how);
	return r;
}

typedef void *(*proc_t)(const char *);
static proc_t r_glx, r_egl;
static void *w_glx(const char *n) { return mine(n, r_glx(n)); }
static void *w_egl(const char *n) { return mine(n, r_egl(n)); }

void *dlsym(void *h, const char *n) {
	void *p = real_dlsym(h, n);
	if (!p || !n)
		return p;
	if (!strcmp(n, "glXGetProcAddressARB") || !strcmp(n, "glXGetProcAddress")) { r_glx = (proc_t)p; return (void *)w_glx; }
	if (!strcmp(n, "eglGetProcAddress")) { r_egl = (proc_t)p; return (void *)w_egl; }
	if (n[0] == 'g' && n[1] == 'l')
		return mine(n, p);
	return p;
}
