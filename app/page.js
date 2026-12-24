'use client';

import { useState } from 'react';
import RepoItem from './components/RepoItem';
import Pagination from './components/Pagination';

const paths = {
  layers: 'M12 2 1 8l11 6 11-6z M2 12l10 5.5L22 12 M2 16l10 5.5L22 16',
  moon: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
  eye: 'M1 12Q12 -4 23 12Q12 28 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
};

function Icon({ name, slash }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
      {slash && <path d="M3 3l18 18" />}
    </svg>
  );
}

export default function Home() {
  const [dark, setDark] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  async function login(event) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.success) setIsAuthenticated(true);
      else setError(data.message || '登录失败，请检查密码。');
    } catch {
      setError('无法连接到服务器，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }

  async function search(term, page = 1) {
    if (!term.trim()) return setError('请输入仓库名称。');
    setLoading(true);
    setError('');
    setQuery(term.trim());
    setSearchTerm(term.trim());
    setRepos([]);
    window.scrollTo(0, 0);
    try {
      const res = await fetch('/api/search?' + new URLSearchParams({ q: term.trim(), page }));
      const data = await res.json();
      if (!res.ok || !data.items) return setError(data.message || '未能获取仓库。');
      setRepos(data.items);
      setTotalResults(data.total_count);
      setCurrentPage(page);
    } catch {
      setError('搜索失败，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header>
        <strong><Icon name="layers" />Release Viewer</strong>
        <button className="theme" aria-label={dark ? '切换浅色模式' : '切换深色模式'}
          onClick={() => setDark(!dark)}><Icon name={dark ? 'sun' : 'moon'} /></button>
      </header>
      <main className={isAuthenticated ? 'workspace' : 'login'}>
        <section className="panel">
          <svg className="github" viewBox="0 0 16 16" fill="currentColor" aria-label="GitHub">
            <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.49c-2.23.49-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.34.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.74.54 1.49v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
          </svg>
          <h1>{isAuthenticated ? '搜索 GitHub 仓库' : '欢迎回来'}</h1>
          <p>{isAuthenticated ? '展开仓库，查看发布版本和下载资源' : '输入访问密码，继续使用 GitHub Release Viewer'}</p>
          {isAuthenticated ? (
            <form className="search" onSubmit={(e) => { e.preventDefault(); search(searchTerm); }}>
              <div className="field">
                <Icon name="search" />
                <input aria-label="仓库名称" placeholder="输入仓库名称或关键词" value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <button className="primary" disabled={loading}>搜索</button>
            </form>
          ) : (
            <form onSubmit={login}>
              <label htmlFor="password">访问密码</label>
              <div className="field">
                <Icon name="lock" />
                <input id="password" name="password" type={visible ? 'text' : 'password'}
                  placeholder="请输入访问密码" autoComplete="current-password" required />
                <button type="button" onClick={() => setVisible(!visible)}
                  aria-label={visible ? '隐藏密码' : '显示密码'}><Icon name="eye" slash={visible} /></button>
              </div>
              <button className="primary" disabled={loading}>
                {loading ? '验证中…' : '登录'}<Icon name="arrow" />
              </button>
            </form>
          )}
          {error && <p role="alert" className="error">{error}</p>}
          {isAuthenticated && !query && <div className="examples">试试
            {['vscode', 'ollama', 'rustdesk'].map(term =>
              <button key={term} onClick={() => search(term)}>{term}</button>)}
          </div>}
          {query && !error && <p role="status">{loading ? '正在搜索…' :
            repos.length ? `“${query}” · ${totalResults.toLocaleString()} 个仓库` : `未找到与“${query}”相关的仓库`}</p>}
          {repos.length > 0 && <>
            <ul>{repos.map(repo => <RepoItem key={repo.id} repo={repo} />)}</ul>
            <Pagination currentPage={currentPage} totalItems={totalResults} itemsPerPage={20}
              onPageChange={(page) => search(query, page)} />
          </>}
        </section>
      </main>
    </div>
  );
}
