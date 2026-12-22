import { useCallback, useMemo, useState } from 'react';
import {
  WishlistApiConfig,
  WishlistApiDataSource,
} from './data/datasources/WishlistApiDataSource';
import { WishlistRepositoryImpl } from './data/repositories/WishlistRepositoryImpl';
import { WishlistItem } from './domain/entities/WishlistItem';
import { WishlistScreen } from './presentation/components/WishlistScreen';

const INITIAL_CONFIG: WishlistApiConfig = {
  mode: import.meta.env.VITE_ROUTE_API_TOKEN ? 'live' : 'demo',
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://ecommerce.routemisr.com/api/v1',
  token: import.meta.env.VITE_ROUTE_API_TOKEN || '',
  simulatedError: 'NONE',
};

export function App() {
  const [apiConfig, setApiConfig] = useState<WishlistApiConfig>(INITIAL_CONFIG);
  const [version, setVersion] = useState(0);

  const { dataSource, repository } = useMemo(() => {
    const ds = new WishlistApiDataSource(apiConfig);
    return {
      dataSource: ds,
      repository: new WishlistRepositoryImpl(ds),
    };
  }, [apiConfig, version]);

  const handleApplyConfig = useCallback((next: WishlistApiConfig) => {
    setApiConfig(next);
    setVersion((v) => v + 1);
  }, []);

  const handleRestoreDemoItem = useCallback(
    (item: WishlistItem, index: number) => {
      dataSource.restoreLocalItem(item, index);
    },
    [dataSource]
  );

  return (
    <WishlistScreen
      repository={repository}
      apiConfig={apiConfig}
      onApplyApiConfig={handleApplyConfig}
      onRestoreDemoItem={handleRestoreDemoItem}
    />
  );
}

export default App;
