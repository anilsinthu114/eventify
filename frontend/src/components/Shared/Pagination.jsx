import { Pagination, Stack } from '@mui/material';

const CustomPagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange,
  sx = {}
}) => {
  const handleChange = (event, value) => {
    onPageChange(value);
  };

  return (
    <Stack spacing={2} sx={{ ...sx, alignItems: 'center', mt: 3 }}>
      <Pagination
        count={totalPages}
        page={currentPage}
        onChange={handleChange}
        color="primary"
        showFirstButton
        showLastButton
      />
    </Stack>
  );
};

export default CustomPagination;