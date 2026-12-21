import { readSheet } from 'read-excel-file/universal-single-thread';

export const getDataFromExcel = async (sheet?: string) => {
	try {
		const result = await fetch('config/katalog.xlsx');
		return await readSheet(await result.blob(), sheet);
	} catch (e) {
		try {
			const result = await fetch('');
			return await readSheet(await result.blob());
		} catch (e) {
			return [];
		}
	}
};
