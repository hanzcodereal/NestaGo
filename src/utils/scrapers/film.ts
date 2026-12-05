import { Datum, Datum2, HomepageApiResponse } from './filmTypes/homepage';
import { LatestMoviesResponse } from './filmTypes/latestMovies';
import { fetch as expoFetch } from 'expo/fetch';
import deviceUserAgent, { userAgentSEC } from '@utils/deviceUserAgent';
import React from 'react';
import { IncomingMessage, ServerResponse } from 'react-native-nitro-http-server';
import { setWebViewOpen } from '../CFBypass';
import { ClaimApi } from './filmTypes/claimApi';
import { LatestSeriesResponse } from './filmTypes/latestSeries';
import { FilmMovieDetailsResponse } from './filmTypes/movie';
import { PlayInfo } from './filmTypes/playInfo';
import { RedeemApi } from './filmTypes/redeemApi';
import { SearchFilmResponse } from './filmTypes/searchFilm';
import { SeriesDetailsResponse } from './filmTypes/series';
import { SeriesEpisodeResponse } from './filmTypes/seriesEpisode';
import { SeriesSeasonResponse } from './filmTypes/seriesSeason';
type FilmHomePage = Array<{
  title: string;
  url: string;
  contentType: string;
  thumbnailUrl: string;
  year: string;
  rating: string;
}>;
type SearchResult = Array<
  Omit<FilmHomePage[number], 'contentType'> & {
    synopsis: string;
    numberOfSeasons?: number;
    quality?: string;
    type: string;
  }
>;
type HlsVariant = {
  bw: number;
  resolution: string;
  name: string;
  url: string;
};
function resolveMasterPlaylist(content: string, masterUrl: string): HlsVariant[] {
  if (!content.includes('#EXT-X-STREAM-INF')) return [];
  const lines = content.split('\n');
  const variants: HlsVariant[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('#EXT-X-STREAM-INF')) {
      const bw = (lines[i].match(/BANDWIDTH=(\d+)/) || [0, '0'])[1];
      const res = (lines[i].match(/RESOLUTION=(\d+x\d+)/) || [0, 'Unknown'])[1];
      const name = (lines[i].match(/NAME="([^"]+)"/) || [0, res !== 'Unknown' ? res : 'Auto'])[1];
      let j = i + 1;
      while (j < lines.length && (lines[j].trim() === '' || lines[j].trim().startsWith('#'))) j++;
      if (j < lines.length) {
        const u = lines[j].trim();
        const fullUrl = u.startsWith('http') ? u : new URL(u, masterUrl).toString();
        variants.push({
          bw: parseInt(bw),
          resolution: res,
          name: name,
          url: fullUrl,
        });
      }
    }
  }
  variants.sort((a, b) => b.bw - a.bw);
  return variants;
}
export const __ALIAS = 'idlix';
export const FILM_DOMAIN = 'z2.idlixku.com';
export const FILM_BASE_URL = 'https://' + FILM_DOMAIN;
const BASE_URL = FILM_BASE_URL;
function fetchPage(
  url: string,
  opt?: RequestInit & {
    asJson?: false;
    autoCaptcha?: boolean;
  },
): Promise<string>;
function fetchPage(
  url: string,
  opt?: RequestInit & {
    asJson: true;
    autoCaptcha?: boolean;
  },
): Promise<any>;
async function fetchPage(
  url: string,
  opt?: RequestInit & {
    asJson?: boolean;
    autoCaptcha?: boolean;
  },
) {
  const response = await fetch(url, {
    headers: {
      accept: '*/*',
      'accept-language': 'en-US,en;q=0.9',
      'cache-control': 'no-cache',
      'content-type': 'application/json',
      pragma: 'no-cache',
      priority: 'u=0, i',
      ...userAgentSEC,
      'upgrade-insecure-requests': '1',
      'User-Agent': deviceUserAgent,
      ...opt?.headers,
    },
    ...opt,
  });
  const asJson = opt?.asJson ?? false;
  if (response.status === 403) {
    if (opt?.autoCaptcha !== false) setWebViewOpen.openWebViewCF(true, url);
    throw new Error('Silahkan selesaikan captcha');
  }
  return await (asJson ? response.json() : response.text());
}
async function getHomepage(signal?: AbortSignal) {
  const api: HomepageApiResponse = await fetchPage(BASE_URL + '/api/homepage', {
    signal,
    asJson: true,
    autoCaptcha: false,
  });
  const allSections = [...api.above, ...api.below];
  const mapContent = (item: Datum | Datum2) => {
    const data = 'content' in item ? item.content : item;
    if (!data) {
      return {
        title: 'Unknown',
        url: '#',
        thumbnailUrl: '',
        contentType: 'Unknown',
        year: 'Unknown',
        rating: 'Unknown',
      };
    }
    const contentType =
      'contentType' in item ? item.contentType : 'contentType' in data ? data.contentType : 'movie';
    const slug = 'slug' in item ? item.slug : data?.slug;
    return {
      title: data.title!,
      url: `${BASE_URL}/api/${contentType === 'movie' ? 'movies' : 'series'}/${slug}`,
      contentType,
      thumbnailUrl: `https://image.tmdb.org/t/p/w500${data.posterPath}`,
      year: (data.releaseDate || data.firstAirDate || 'Unknown').split('-')[0],
      rating: data.voteAverage ?? 'Unknown',
    };
  };
  const featured = allSections.find(s => s.type === 'featured')?.data.map(mapContent) ?? [];
  const trending = allSections.find(s => s.type === 'trending')?.data.map(mapContent) ?? [];
  return {
    featured,
    trending,
  };
}
async function getLatestMovies(page = 1, signal?: AbortSignal) {
  const api: LatestMoviesResponse = await fetchPage(
    `${BASE_URL}/api/movies?page=${page}&limit=36&sort=createdAt`,
    {
      signal,
      asJson: true,
      autoCaptcha: false,
    },
  );
  return api.data.map(item => ({
    title: item.title,
    url: `${BASE_URL}/api/movies/${item.slug}`,
    thumbnailUrl: `https://image.tmdb.org/t/p/w500${item.posterPath}`,
    year: item.releaseDate.split('-')[0],
    contentType: 'movie',
    rating: item.voteAverage ?? 'Unknown',
  }));
}
async function getLatestSeries(page = 1, signal?: AbortSignal) {
  const api: LatestSeriesResponse = await fetchPage(
    `${BASE_URL}/api/series?page=${page}&limit=36&sort=createdAt`,
    {
      signal,
      asJson: true,
      autoCaptcha: false,
    },
  );
  return api.data.map(item => ({
    title: item.title,
    url: `${BASE_URL}/api/series/${item.slug}`,
    thumbnailUrl: `https://image.tmdb.org/t/p/w500${item.posterPath}`,
    year: item.firstAirDate?.split('-')[0],
    contentType: 'tv_series',
    rating: item.voteAverage ?? 'Unknown',
  }));
}
async function searchFilm(query: string, signal?: AbortSignal) {
  const searchUrl = `${BASE_URL}/api/search?q=${encodeURIComponent(query)}&page=1&limit=24`;
  const api: SearchFilmResponse = await fetchPage(searchUrl, {
    signal,
    asJson: true,
  });
  return api.results.map(item => ({
    title: item.title,
    url: `${BASE_URL}/api/${item.contentType === 'movie' ? 'movies' : 'series'}/${item.slug}`,
    thumbnailUrl: `https://image.tmdb.org/t/p/w500${item.posterPath}`,
    year: item.releaseDate?.split('-')[0] || item.firstAirDate?.split('-')[0] || 'Unknown',
    rating: String(item.voteAverage ?? 'Unknown'),
    numberOfSeasons: item.numberOfSeasons,
    quality: item.quality,
    synopsis: item.overview,
    type: item.contentType === 'movie' ? 'Movie' : 'Series',
  }));
}
type FilmInfo = {
  title: string;
  genres: string[];
  releaseDate: string;
  coverImage: string;
  backgroundImage: string;
  synopsis: string;
  additionalInfo: {
    [key: string]: string;
  };
};
type FilmEpisode = {
  episodeImage: string;
  episodeNumber: string;
  episodeId: string;
  episodeTitle: string;
  episodeUrl: string;
  releaseDate: string;
};
type FilmSeason = {
  season: string;
  seasonNumber: number;
  episodes: FilmEpisode[];
};
function getFilmInfo(api: SeriesDetailsResponse | FilmMovieDetailsResponse) {
  const releaseDate = ('releaseDate' in api ? api.releaseDate : api.firstAirDate) || 'Unknown';
  const year = releaseDate.split('-')[0];
  const title = api.title + `${year ? ` (${year})` : ''}`;
  const genres = api.genres?.map(g => g.name) || [];
  const coverImage = `https://image.tmdb.org/t/p/w500${api.posterPath}`;
  const backgroundImage = `https://image.tmdb.org/t/p/w780${api.backdropPath}`;
  const synopsis = api.overview || 'No synopsis available.';
  const additionalInfo: {
    [key: string]: string;
  } = {};
  additionalInfo.Rating = api.voteAverage ? String(api.voteAverage) : 'Unknown';
  if ('runtime' in api && api.runtime) {
    additionalInfo['Rata-rata waktu tonton'] = `${api.runtime} menit`;
  }
  additionalInfo.Popularitas = api.popularity ? String(api.popularity) : 'Unknown';
  additionalInfo['Bahasa Asli'] = api.originalLanguage || 'Unknown';
  additionalInfo.Negara = api.country || 'Unknown';
  additionalInfo.Status = api.status || 'Unknown';
  additionalInfo.Produksi = api.productionCompanies
    ? api.productionCompanies.map(p => p.name).join(', ')
    : 'Unknown';
  if ('numberOfSeasons' in api && api.numberOfSeasons) {
    additionalInfo['Total season'] = api.numberOfSeasons.toString();
  }
  return { title, genres, releaseDate, coverImage, backgroundImage, synopsis, additionalInfo };
}
type FilmDetails_Detail = {
  type: 'detail';
  info: FilmInfo;
  defaultSeason: FilmSeason;
  seasons: number[];
};
type FilmDetail_Stream = {
  type: 'stream';
  streamingLink: string;
  subtitleLink?: string;
  title: string;
  originalLanguage: string;
  quality?: string;
  country: string;
  director?: string;
  releaseDate: string;
  backgroundImage: string;
  rating: string;
  genres: string[];
  synopsis: string;
  thumbnailUrl: string;
  season?: string;
  episode?: string;
  next?: string;
  prev?: string;
  variants?: HlsVariant[];
  claim?: string;
  redeemUrl?: string;
};
type FilmDetails = FilmDetails_Detail | FilmDetail_Stream;
type PossibleAPIResponse = SeriesDetailsResponse | SeriesEpisodeResponse | FilmMovieDetailsResponse;
async function getFilmDetails(
  filmUrl: string,
  signal?: AbortSignal,
  onWaitTime?: (waitTime: number, totalWaitTime: number) => void,
): Promise<FilmDetails> {
  const api: PossibleAPIResponse = await fetchPage(filmUrl, { signal, asJson: true });
  if ('defaultSeason' in api) {
    const info = getFilmInfo(api);
    const seasons = api.seasons.map(s => s.seasonNumber);
    const defaultSeason = {
      season: `Season ${api.defaultSeason.seasonNumber}`,
      seasonNumber: api.defaultSeason.seasonNumber,
      episodes: api.defaultSeason.episodes.map(e => ({
        episodeImage: `https://image.tmdb.org/t/p/w500${e.stillPath}`,
        episodeNumber: `${api.defaultSeason.seasonNumber} - ${e.episodeNumber}`,
        episodeId: e.id,
        episodeTitle: e.name,
        episodeUrl: `${BASE_URL}/api/series/${api.slug}/season/${api.defaultSeason.seasonNumber}/episode/${e.episodeNumber}`,
        releaseDate: e.airDate,
      })),
    };
    return { type: 'detail', info, defaultSeason, seasons };
  }
  if ('episode' in api) {
    const epApi = api;
    const playInfo: PlayInfo = await fetchPage(
      BASE_URL + '/api/watch/play-info/episode/' + epApi.episode.id,
      {
        signal,
        asJson: true,
      },
    );
    const { claimApi, redeemApi } = await redeemVideo(playInfo, signal, onWaitTime);
    let variants: HlsVariant[] = [];
    try {
      const manifestContent = await fetchPage(redeemApi.url, {
        signal,
      });
      variants = resolveMasterPlaylist(manifestContent, redeemApi.url);
    } catch {}
    const episodes = epApi.season.episodes;
    const currentIdx = episodes.findIndex(e => e.id === epApi.episode.id);
    const nextEp = episodes[currentIdx + 1];
    const prevEp = episodes[currentIdx - 1];
    const genres: string[] = await fetchPage(`${BASE_URL}/api/series/${epApi.series.slug}`, {
      signal,
      asJson: true,
    }).then(res => res.genres.map((g: any) => g.name));
    const year = epApi.series.firstAirDate?.split('-')[0];
    return {
      type: 'stream',
      title: epApi.series.title + `${year ? ` (${year})` : ''}`,
      originalLanguage: epApi.series.originalLanguage,
      country: epApi.series.country,
      streamingLink: redeemApi.url,
      claim: claimApi.claim,
      redeemUrl: claimApi.redeemUrl,
      subtitleLink:
        redeemApi.subtitles.find(s => s.lang === 'id')?.path ?? redeemApi.subtitles[0]?.path,
      releaseDate: epApi.episode.airDate,
      rating: epApi.episode.voteAverage || '0',
      genres,
      synopsis: epApi.episode.overview || 'Tidak ada deskripsi episode.',
      thumbnailUrl: `https://image.tmdb.org/t/p/w500${epApi.series.posterPath}`,
      backgroundImage: `https://image.tmdb.org/t/p/w780${epApi.series.backdropPath}`,
      season: epApi.season.seasonNumber.toString(),
      episode: epApi.episode.episodeNumber.toString(),
      next: nextEp
        ? `${BASE_URL}/api/series/${epApi.series.slug}/season/${epApi.season.seasonNumber}/episode/${nextEp.episodeNumber}`
        : undefined,
      prev: prevEp
        ? `${BASE_URL}/api/series/${epApi.series.slug}/season/${epApi.season.seasonNumber}/episode/${prevEp.episodeNumber}`
        : undefined,
      variants,
    };
  }
  const movieApi = api;
  const playInfo: PlayInfo = await fetchPage(
    BASE_URL + '/api/watch/play-info/movie/' + movieApi.id,
    {
      signal,
      asJson: true,
    },
  );
  const { redeemApi, claimApi } = await redeemVideo(playInfo, signal, onWaitTime);
  let variants: HlsVariant[] = [];
  try {
    const manifestContent = await fetchPage(redeemApi.url, {
      headers: {
        Origin: BASE_URL,
        Referer: BASE_URL + '/',
      },
      signal,
    });
    variants = resolveMasterPlaylist(manifestContent, redeemApi.url);
  } catch {}
  const year = movieApi.releaseDate?.split('-')[0];
  return {
    type: 'stream',
    title: movieApi.title + `${year ? ` (${year})` : ''}`,
    originalLanguage: movieApi.originalLanguage,
    quality: movieApi.quality,
    country: movieApi.country,
    director: movieApi.director,
    streamingLink: redeemApi.url,
    claim: claimApi.claim,
    redeemUrl: claimApi.redeemUrl,
    subtitleLink:
      redeemApi.subtitles.find(s => s.lang === 'id')?.path ?? redeemApi.subtitles[0]?.path,
    releaseDate: movieApi.releaseDate,
    rating: movieApi.voteAverage || '0',
    genres: movieApi.genres?.map(g => g.name) || [],
    synopsis: movieApi.overview || 'Tidak ada sinopsis.',
    thumbnailUrl: `https://image.tmdb.org/t/p/w500${movieApi.posterPath}`,
    backgroundImage: `https://image.tmdb.org/t/p/w780${movieApi.backdropPath}`,
    variants,
  };
}
async function redeemVideo(
  playInfo: PlayInfo,
  signal?: AbortSignal,
  onWaitTime?: (waitTime: number, totalWaitTime: number) => void,
): Promise<{
  redeemApi: RedeemApi;
  claimApi: ClaimApi;
}> {
  let timeout: NodeJS.Timeout | undefined;
  const totalWaitTime = Math.floor(Math.max(0, playInfo.unlockAt - playInfo.serverNow) / 1000) || 0;
  const startTime = Date.now();
  const updateProgress = () => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    onWaitTime?.(Math.min(elapsed, totalWaitTime), totalWaitTime);
  };
  updateProgress();
  await new Promise((res, rej) => {
    const interval = setInterval(updateProgress, 1000);
    const handler = () => {
      clearTimeout(timeout);
      clearInterval(interval);
      const err = new Error('Aborted');
      err.name = 'AbortError';
      rej(err);
    };
    if (signal?.aborted) return handler();
    signal?.addEventListener('abort', handler, { once: true });
    timeout = setTimeout(
      () => {
        signal?.removeEventListener('abort', handler);
        clearInterval(interval);
        res(true);
      },
      Math.max(0, playInfo.unlockAt - playInfo.serverNow) + 1000,
    );
  });
  const claimApi: ClaimApi = await fetchPage(BASE_URL + '/api/watch/session/claim', {
    method: 'POST',
    signal,
    asJson: true,
    body: JSON.stringify({ gateToken: playInfo.gateToken }),
  });
  const redeemApi: RedeemApi = await fetchPage(claimApi.redeemUrl, {
    method: 'POST',
    signal,
    headers: {
      Referer: FILM_BASE_URL + '/',
      Origin: FILM_BASE_URL,
    },
    asJson: true,
    body: JSON.stringify({ claim: claimApi.claim }),
  });
  return { redeemApi, claimApi };
}
async function getFilmSeasonDetails(seasonUrl: string, signal?: AbortSignal): Promise<FilmSeason> {
  const api: SeriesSeasonResponse = await fetchPage(seasonUrl, { signal, asJson: true });
  return {
    season: `Season ${api.season.seasonNumber}`,
    seasonNumber: api.season.seasonNumber,
    episodes: api.season.episodes.map(e => ({
      episodeImage: `https://image.tmdb.org/t/p/w500${e.stillPath}`,
      episodeNumber: `${api.season.seasonNumber} - ${e.episodeNumber}`,
      episodeId: e.id,
      episodeTitle: e.name,
      episodeUrl: `${BASE_URL}/api/series/${api.series.slug}/season/${api.season.seasonNumber}/episode/${e.episodeNumber}`,
      releaseDate: e.airDate,
    })),
  };
}
function filterManifestByResolution(manifest: string, targetRes: string): string {
  if (!targetRes || targetRes === 'Auto') return manifest;
  const lines = manifest.split('\n');
  const result: string[] = [];
  let skipNextLine = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (skipNextLine) {
      skipNextLine = false;
      continue;
    }
    if (line.startsWith('#EXT-X-STREAM-INF')) {
      if (line.includes(`NAME="${targetRes}"`) || line.includes(`RESOLUTION=${targetRes}`)) {
        result.push(line);
      } else {
        skipNextLine = true;
      }
    } else {
      result.push(line);
    }
  }
  return result.join('\n');
}
function rewriteManifestToLocalProxy(
  STREAMING_MIDDLE_SERVER_PORT: number,
  data: string,
  baseUrl: string,
  masterResolution: string,
): string {
  const lines = data.split('\n');
  let result = '';
  const isMaster = data.includes('#EXT-X-STREAM-INF');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      result += '\n';
      continue;
    }
    if (line.startsWith('#')) {
      if (line.includes('URI="')) {
        const newLine = line.replace(/URI="([^"]+)"/g, (match, url: string) => {
          let fullUrl: string;
          const urlSplit = url.split('/');
          if (urlSplit.length - 1 > 3) {
            fullUrl = url.startsWith('http') ? url : `${baseUrl}/${urlSplit.slice(-3).join('/')}`;
          } else {
            fullUrl = url.startsWith('http') ? url : `${baseUrl}/${url}`;
          }
          const route = isMaster
            ? `/manifest?res=${encodeURIComponent(masterResolution)}&`
            : `/segment?`;
          return `URI="http://localhost:${STREAMING_MIDDLE_SERVER_PORT}${route}url=${encodeURIComponent(fullUrl)}"`;
        });
        result += newLine + '\n';
      } else {
        result += line + '\n';
      }
    } else {
      let fullUrl: string;
      const urlSplit = line.split('/');
      if (urlSplit.length - 1 > 3) {
        fullUrl = line.startsWith('http') ? line : `${baseUrl}/${urlSplit.slice(-3).join('/')}`;
      } else {
        fullUrl = line.startsWith('http') ? line : `${baseUrl}/${line}`;
      }
      const route = isMaster
        ? `/manifest?res=${encodeURIComponent(masterResolution)}&`
        : `/segment?`;
      result += `http://localhost:${STREAMING_MIDDLE_SERVER_PORT}${route}url=${encodeURIComponent(fullUrl)}\n`;
    }
  }
  return result;
}
export const STREAMING_MIDDLE_SERVER_PORT = 43621;
export const middleServerCallback = async (
  req: IncomingMessage,
  res: ServerResponse,
  checkAndRotateTokenRef: React.RefObject<() => Promise<void>>,
  activeTokenRef: React.RefObject<string | undefined>,
) => {
  try {
    const localUrlObj = new URL(`http://localhost${req.url}`);
    const path = localUrlObj.pathname;
    if (path === '/manifest') {
      await checkAndRotateTokenRef.current();
      const originalManifestUrl = decodeURIComponent(localUrlObj.searchParams.get('url')!);
      const targetRes = localUrlObj.searchParams.get('res') || 'Auto';
      const upstreamUrlObj = new URL(originalManifestUrl);
      if (activeTokenRef.current) {
        upstreamUrlObj.searchParams.set('t', activeTokenRef.current);
      }
      const manifestResponse = await expoFetch(upstreamUrlObj.toString(), {
        headers: {
          'Cache-Control': 'no-store',
          origin: FILM_BASE_URL,
          referer: FILM_BASE_URL + '/',
          Accept: '*/*',
          'User-Agent': deviceUserAgent,
        },
      });
      let manifestText = await manifestResponse.text();
      if (targetRes !== 'Auto' && manifestText.includes('#EXT-X-STREAM-INF')) {
        manifestText = filterManifestByResolution(manifestText, targetRes);
      }
      const baseUrl =
        upstreamUrlObj.origin +
        upstreamUrlObj.pathname.substring(0, upstreamUrlObj.pathname.lastIndexOf('/'));
      const rebuildHLS = rewriteManifestToLocalProxy(
        STREAMING_MIDDLE_SERVER_PORT,
        manifestText,
        baseUrl,
        targetRes,
      );
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      res.end(rebuildHLS, 'utf-8');
    } else if (req.url.startsWith('/segment')) {
      await checkAndRotateTokenRef.current();
      const originalSegmentUrl = decodeURIComponent(localUrlObj.searchParams.get('url')!);
      const segmentUrlObj = new URL(originalSegmentUrl);
      if (activeTokenRef.current) {
        segmentUrlObj.searchParams.set('t', activeTokenRef.current);
      }
      const fetchHeaders: any = {
        'Cache-Control': 'no-store',
        origin: FILM_BASE_URL,
        referer: FILM_BASE_URL + '/',
        'User-Agent': deviceUserAgent,
      };
      if (req.headers.range || req.headers.Range) {
        fetchHeaders.Range = req.headers.range || req.headers.Range;
      }
      const segmentResponse = await expoFetch(segmentUrlObj.toString(), {
        headers: fetchHeaders,
      });
      res.statusCode = segmentResponse.status;
      res.setHeader(
        'Content-Type',
        segmentResponse.headers.get('content-type') || 'application/octet-stream',
      );
      const contentRange = segmentResponse.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);
      try {
        const arrayBuffer = await segmentResponse.arrayBuffer();
        res.end(arrayBuffer);
      } catch {
        res.statusCode = 500;
        res.end();
      }
    } else {
      res.statusCode = 404;
      res.end('Not Found', 'utf-8');
    }
  } catch {
    res.statusCode = 500;
    res.end('Server Error', 'utf-8');
  }
};
export {
  filterManifestByResolution,
  getFilmDetails,
  getFilmSeasonDetails,
  getHomepage,
  getLatestMovies,
  getLatestSeries,
  rewriteManifestToLocalProxy,
  searchFilm,
};
export type {
  FilmDetail_Stream,
  FilmDetails,
  FilmDetails_Detail,
  FilmEpisode,
  FilmHomePage,
  FilmInfo,
  FilmSeason,
  HlsVariant,
  SearchResult,
};
