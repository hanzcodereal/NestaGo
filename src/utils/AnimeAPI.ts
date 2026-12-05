import {
  AniDetail,
  AniStreaming,
  EpisodeBaruHome,
  listAnimeTypeList,
  NewAnimeList,
  SearchAnime,
} from '@/types/anime';
import { ToastAndroid } from 'react-native';
import { setWebViewOpen } from './CFBypass';
import deviceUserAgent from './deviceUserAgent';
import {
  BASE,
  fetchStreamingResolution,
  fromUrl,
  jadwalAnime,
  listAnime,
  newAnime,
  searchAnime,
} from './scrapers/animeSeries';
class AnimeAPI {
  static async home(signal?: AbortSignal): Promise<EpisodeBaruHome> {
    const [newAnimeRelease, jadwalAnimeRelease] = await Promise.all([
      newAnime(undefined, signal),
      jadwalAnime(signal),
    ]);
    return {
      newAnime: newAnimeRelease,
      jadwalAnime: jadwalAnimeRelease,
    };
  }
  static async newAnime(
    page: number | undefined = 1,
    signal?: AbortSignal,
  ): Promise<NewAnimeList[]> {
    return await newAnime(page, signal);
  }
  static async search(query: string, signal?: AbortSignal): Promise<SearchAnime> {
    const { status } = await fetch(BASE.url + `/?s=${query}&post_type=anime`, {
      method: 'HEAD',
      signal,
      headers: {
        'User-Agent': deviceUserAgent,
      },
    });
    if (status === 403) {
      setWebViewOpen.openWebViewCF(true, BASE.url + `/?s=${query}&post_type=anime`);
      throw new Error('Silahkan selesaikan captcha');
    }
    return {
      result: await searchAnime(query, signal),
    };
  }
  static async fromUrl(
    link: string,
    resolution?: string,
    skipAutoRes?: boolean,
    detailOnly?: boolean,
    signal?: AbortSignal,
  ): Promise<fromUrlJSON | 'Unsupported'> {
    try {
      const statusCode = await fetch(link, {
        headers: {
          'User-Agent': deviceUserAgent,
        },
        method: 'HEAD',
        signal,
      }).catch(err => {
        if (err instanceof Error && err.message.includes('Aborted')) throw new Error('canceled');
        else return err as Error;
      });
      if (statusCode instanceof Error) {
        throw statusCode;
      }
      if (statusCode.status === 403) {
        setWebViewOpen.openWebViewCF(true, link);
        throw new Error('Silahkan selesaikan captcha');
      }
      return (await fromUrl(link, resolution, skipAutoRes, detailOnly, signal)) as fromUrlJSON;
    } catch (e: any) {
      if (e.message === 'Silahkan selesaikan captcha') {
        ToastAndroid.show('Silahkan selesaikan captcha', ToastAndroid.SHORT);
        throw e;
      } else if (
        e.message !== 'Network Error' ||
        e.name !== 'AbortError' ||
        e.message !== 'canceled'
      ) {
        throw e;
      }
      return 'Unsupported';
    }
  }
  static async listAnime(
    signal?: AbortSignal,
    streamingCallback?: (data: listAnimeTypeList[]) => void,
  ): Promise<listAnimeTypeList[]> {
    return await listAnime(signal, streamingCallback);
  }
  static async reqResolution(
    requestData: string,
    reqNonceAction: string,
    reqResolutionWithNonceAction: string,
    signal?: AbortSignal,
  ): Promise<string | undefined> {
    return await fetchStreamingResolution(
      requestData,
      reqNonceAction,
      reqResolutionWithNonceAction,
      undefined,
      signal,
    );
  }
}
type fromUrlJSON = AniStreaming | AniDetail;
export default AnimeAPI;
