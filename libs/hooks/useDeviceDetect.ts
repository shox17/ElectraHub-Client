import { useEffect, useState } from 'react';

type DeviceType = 'mobile' | 'desktop';

const useDeviceDetect = (): DeviceType => {
	const [device, setDevice] = useState<DeviceType>('desktop');

	useEffect(() => {
		if (typeof window === 'undefined') return;

		const userAgent = navigator.userAgent;
		const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);

		setDevice(isMobile ? 'mobile' : 'desktop');
	}, []);

	return device;
};

export default useDeviceDetect;