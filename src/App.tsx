import React, {useCallback, useMemo, useState} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {
  WishlistApiConfig,
  WishlistApiDataSource,
} from './data/datasources/WishlistApiDataSource';
import {WishlistRepositoryImpl} from './data/repositories/WishlistRepositoryImpl';
import type {WishlistItem} from './domain/entities/WishlistItem';
import {WishlistScreen} from './presentation/components/WishlistScreen';

const INITIAL_CONFIG: WishlistApiConfig = {
  mode: 'demo',
  baseUrl: 'https://ecommerce.routemisr.com/api/v1',
  token: '',
  simulatedError: 'NONE',
};

function App(): React.JSX.Element {
  const [apiConfig, setApiConfig] =
    useState<WishlistApiConfig>(INITIAL_CONFIG);
  const [version, setVersion] = useState(0);

  const {dataSource, repository} = useMemo(() => {
    void version;
    const ds = new WishlistApiDataSource(apiConfig);
    return {
      dataSource: ds,
      repository: new WishlistRepositoryImpl(ds),
    };
  }, [apiConfig, version]);

  const handleApplyConfig = useCallback((next: WishlistApiConfig) => {
    setApiConfig(next);
    setVersion(v => v + 1);
  }, []);

  const handleRestoreDemoItem = useCallback(
    (item: WishlistItem, index: number) => {
      dataSource.restoreLocalItem(item, index);
    },
    [dataSource],
  );

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <WishlistScreen
        repository={repository}
        apiConfig={apiConfig}
        onApplyApiConfig={handleApplyConfig}
        onRestoreDemoItem={handleRestoreDemoItem}
      />
    </SafeAreaProvider>
  );
}

export default App;
