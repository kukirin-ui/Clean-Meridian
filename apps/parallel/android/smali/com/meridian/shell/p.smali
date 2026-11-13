.class public final Lcom/meridian/shell/p;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/ViewTreeObserver$OnGlobalLayoutListener;


# instance fields
.field public final synthetic a:Lcom/meridian/shell/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/p;->a:Lcom/meridian/shell/MainActivity;

    return-void
.end method


# virtual methods
.method public final onGlobalLayout()V
    .locals 4

    iget-object v0, p0, Lcom/meridian/shell/p;->a:Lcom/meridian/shell/MainActivity;

    iget-object v1, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    if-nez v1, :cond_0

    return-void

    :cond_0
    new-instance v1, Landroid/graphics/Rect;

    invoke-direct {v1}, Landroid/graphics/Rect;-><init>()V

    iget-object v2, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    invoke-virtual {v2, v1}, Landroid/view/View;->getWindowVisibleDisplayFrame(Landroid/graphics/Rect;)V

    iget-object v2, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    invoke-virtual {v2}, Landroid/view/View;->getRootView()Landroid/view/View;

    move-result-object v2

    invoke-virtual {v2}, Landroid/view/View;->getHeight()I

    move-result v2

    if-gtz v2, :cond_1

    return-void

    :cond_1
    iget v1, v1, Landroid/graphics/Rect;->bottom:I

    sub-int v1, v2, v1

    div-int/lit8 v2, v2, 0x6

    const/4 v3, 0x0

    if-le v1, v2, :cond_2

    goto :goto_0

    :cond_2
    move v1, v3

    :goto_0
    iget-object v2, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    invoke-virtual {v2}, Landroid/view/View;->getPaddingBottom()I

    move-result v2

    if-eq v2, v1, :cond_3

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    invoke-virtual {v0, v3, v3, v3, v1}, Landroid/view/View;->setPadding(IIII)V

    :cond_3
    return-void
.end method
