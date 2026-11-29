import { STYLE } from '@/trading-ui/adapters/library';
import { Box, Stack, Typography } from '@mui/material';
import { WrapperComponent } from '../../../../../components/wrapper';
import { DataTableStatusTabs, DataTableToolbar, type DataTableToolbarAction } from '../../../../../components/data-table';
import { useCallback, useMemo, useState } from 'react';
import useSWR from 'swr';
import { isJavaBackend } from '@/common/config/app.config';
import { javaListProductReviews, javaReplyProductReview } from '@/apis/java/java-product-review.api';
import { createSharedTimeFilterToolbarAction } from '../../../../../components/time-filter/shared-time-filter';
import { Send01 } from '@untitledui/icons';
import { TYPOGRAPHY_STYLES } from '../../../../../common/constant/typography.constant';
import { CustomButton } from '../../../../../components/button';
import { PRODUCT_REVIEWS_PAGE_SCOPE } from '../../../product-permission.constants';
import { useListPageViewAccess } from '../../../../../permissions/use-list-page-view-access.hook';
import { CheckboxComponent } from '../../../../../components/check-box/check-box.element';
import { StackRowAlignCenter } from '../../../../../components/styled';
import { ProductReviewCard } from '../../components/product-review-card.component';
import { MOCK_PRODUCT_REVIEWS, PRODUCT_REVIEW_STATUS_TABS } from '../../product-review.constant';
import { EmptyComponent } from '../../../../../components/empty/empty.component';
import { ProductReviewReplyDialog } from '../../components/product-review-reply-dialog.component';
import { ProductReviewStatus, type ProductReview } from '../../product-review.interface';
import { SnackbarType, useSnackbar } from '@/hooks/use-snackbar.hook';
import { getErrorMessage } from '../../../../../common/utils';

const mapJavaStatus = (status: string): ProductReviewStatus => {
  if (status === 'APPROVED') return ProductReviewStatus.APPROVED;
  if (status === 'REJECTED') return ProductReviewStatus.REJECTED;
  return ProductReviewStatus.PENDING;
};

export const ProductReviewListPage = () => {
  const canViewList = useListPageViewAccess(PRODUCT_REVIEWS_PAGE_SCOPE, { listApiCode: 'api_product_review_list' });
  const { showSnackbar } = useSnackbar();
  const [activeTab, setActiveTab] = useState<ProductReviewStatus>(ProductReviewStatus.APPROVED);
  const [searchValue, setSearchValue] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState<{ data: string[]; toggle: boolean }>({
    data: [],
    toggle: false,
  });

  const reviewsSwr = useSWR(canViewList && isJavaBackend() ? ['admin/product-reviews', 'APPROVED'] : null, () =>
    javaListProductReviews('APPROVED'),
  );

  const filteredReviews = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (isJavaBackend()) {
      const rows: ProductReview[] = (reviewsSwr.data ?? []).map((row) => ({
        id: row.id,
        authorName: row.authorName,
        orderCode: '—',
        productName: `SP #${row.productId}`,
        productSku: row.productId,
        productImage: row.images?.[0] || '',
        rating: row.rating,
        reviewTitle: row.title,
        reviewContent: row.content,
        reviewImages: row.images ?? [],
        createdAt: row.createdAt || '',
        status: mapJavaStatus(row.status),
        replies: (row.replies ?? []).map((reply) => ({
          id: reply.id,
          authorType: reply.authorType,
          authorName: reply.authorName,
          message: reply.message,
          createdAt: reply.createdAt,
        })),
      }));
      return q ? rows.filter((r) => `${r.authorName} ${r.reviewTitle} ${r.reviewContent}`.toLowerCase().includes(q)) : rows;
    }
    return MOCK_PRODUCT_REVIEWS.filter((r) => r.status === activeTab);
  }, [activeTab, reviewsSwr.data, searchValue]);
  const statusTabs = PRODUCT_REVIEW_STATUS_TABS.map(tab => ({ ...tab, count: isJavaBackend() ? undefined : tab.count }));

  const toolbarActions = useMemo<DataTableToolbarAction[]>(
    () => [
      {
        ...createSharedTimeFilterToolbarAction({
          selectedTimeLabel: 'Thời gian',
          onSelectCustom: () => undefined,
          onSelectPreset: () => {},
        }),
      },
    ],
    [],
  );

  const handleToggleAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedIds(filteredReviews.map((r) => r.id));
      } else {
        setSelectedIds([]);
      }
    },
    [filteredReviews],
  );

  const handleToggleRow = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((i) => i !== id)));
  }, []);

  const openReply = (ids: string[]) => {
    setIsReplyDialogOpen({ data: ids, toggle: true });
  };

  const isAllSelected = filteredReviews.length > 0 && selectedIds.length === filteredReviews.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < filteredReviews.length;

  if (!canViewList) return null;

  return (
    <Stack
      sx={{
        height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`,
        boxSizing: 'border-box',
        minHeight: 0,
        bgcolor: '#F9FAFB',
      }}
    >
      <WrapperComponent
        label="Danh sách đánh giá"
        tabs={<DataTableStatusTabs tabs={statusTabs} activeValue={activeTab} onChange={(val) => setActiveTab(val as ProductReviewStatus)} />}
      >
        <Stack gap={2} sx={{ flex: 1, minHeight: 0, p: 3, overflowY: 'auto' }}>
          <Box
            sx={{
              p: '16px',
              border: '1px solid #E5E7EB',
              bgcolor: '#FFFFFF',
              borderRadius: '10px',
            }}
          >
            <DataTableToolbar embedded searchValue={searchValue} onSearchChange={setSearchValue} searchPlaceholder="Tìm theo tên trang hoặc URL..." actions={toolbarActions} />
          </Box>

          <Box
            sx={{
              p: '16px 12px',
              border: '1px solid #E5E7EB',
              bgcolor: '#FFFFFF',
              borderRadius: '10px',
            }}
          >
            <StackRowAlignCenter gap={2}>
              <StackRowAlignCenter gap={1.5}>
                <CheckboxComponent size="medium" checked={isAllSelected} indeterminate={isIndeterminate} isSameButton={true} onChange={(_, next) => handleToggleAll(next)} sx={{ p: 0 }} />
                <Typography sx={{ ...TYPOGRAPHY_STYLES.base.semibold, color: '#333333' }}>Chọn tất cả ({selectedIds.length})</Typography>
              </StackRowAlignCenter>

              <Box sx={{ width: '1px', height: 32, bgcolor: '#E5E7EB' }} />

              <CustomButton
                variant="outline"
                fullWidth={false}
                startIcon={<Send01 size={18} />}
                disabled={selectedIds.length === 0}
                onClick={() => openReply(selectedIds)}
                sx={{
                  color: '#344054',
                  borderColor: '#D0D5DD',
                  borderRadius: '10px',
                  padding: '6px 12px',
                  '&:hover': { bgcolor: '#F9FAFB', borderColor: '#D0D5DD' },
                  '&:disabled': { color: '#98A2B3', borderColor: '#EAECF0' },
                }}
              >
                Trả lời
              </CustomButton>
            </StackRowAlignCenter>
          </Box>

          {filteredReviews.length > 0 ? (
            <Stack gap={2}>
              {filteredReviews.map((review) => (
                <ProductReviewCard
                  key={review.id}
                  {...review}
                  checked={selectedIds.includes(review.id)}
                  onToggleChecked={(checked) => handleToggleRow(review.id, checked)}
                  onReply={() => openReply([review.id])}
                />
              ))}
            </Stack>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <EmptyComponent />
            </Box>
          )}
        </Stack>
      </WrapperComponent>

      {isReplyDialogOpen.toggle && (
        <ProductReviewReplyDialog
          open={isReplyDialogOpen.toggle}
          onClose={() => setIsReplyDialogOpen({ data: [], toggle: false })}
          onConfirm={(reply) => {
            void (async () => {
              try {
                if (isJavaBackend()) {
                  await Promise.all(isReplyDialogOpen.data.map((id) => javaReplyProductReview(id, reply)));
                  await reviewsSwr.mutate();
                }
                showSnackbar({ type: SnackbarType.SUCCESS, message: 'Đã gửi phản hồi.' });
              } catch (error) {
                showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
              } finally {
                setIsReplyDialogOpen({ data: [], toggle: false });
                setSelectedIds([]);
              }
            })();
          }}
        />
      )}
    </Stack>
  );
};
