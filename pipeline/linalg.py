"""Small dense linear algebra, standard library only.

solve():       Gaussian elimination with partial pivoting (normal equations, 3x3 here).
jacobi_eig():  eigen-decomposition of a symmetric matrix by cyclic Jacobi rotations
               (exact to machine precision for the 11x11 covariance matrices used in PCA).
"""

from math import sqrt


def solve(A: list[list[float]], b: list[float]) -> list[float]:
    n = len(A)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        if abs(M[p][c]) < 1e-14:
            raise ValueError("singular matrix")
        M[c], M[p] = M[p], M[c]
        for r in range(c + 1, n):
            f = M[r][c] / M[c][c]
            for k in range(c, n + 1):
                M[r][k] -= f * M[c][k]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (M[r][n] - sum(M[r][k] * x[k] for k in range(r + 1, n))) / M[r][r]
    return x


def jacobi_eig(S: list[list[float]], tol: float = 1e-12, max_sweeps: int = 100):
    """Returns (eigenvalues, eigenvectors as columns), sorted by eigenvalue, largest first."""
    n = len(S)
    A = [row[:] for row in S]
    V = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    for _ in range(max_sweeps):
        off = sqrt(sum(A[i][j] ** 2 for i in range(n) for j in range(n) if i != j))
        if off < tol:
            break
        for p in range(n - 1):
            for q in range(p + 1, n):
                if abs(A[p][q]) < 1e-300:
                    continue
                theta = (A[q][q] - A[p][p]) / (2 * A[p][q])
                t = (1 if theta >= 0 else -1) / (abs(theta) + sqrt(theta * theta + 1))
                c = 1 / sqrt(t * t + 1)
                s = t * c
                for k in range(n):  # rotate columns p, q
                    akp, akq = A[k][p], A[k][q]
                    A[k][p], A[k][q] = c * akp - s * akq, s * akp + c * akq
                for k in range(n):  # rotate rows p, q
                    apk, aqk = A[p][k], A[q][k]
                    A[p][k], A[q][k] = c * apk - s * aqk, s * apk + c * aqk
                for k in range(n):
                    vkp, vkq = V[k][p], V[k][q]
                    V[k][p], V[k][q] = c * vkp - s * vkq, s * vkp + c * vkq
    vals = [A[i][i] for i in range(n)]
    order = sorted(range(n), key=lambda i: -vals[i])
    return [vals[i] for i in order], [[V[r][i] for i in order] for r in range(n)]


def covariance(X: list[list[float]]) -> list[list[float]]:
    """Sample covariance of the columns of X (rows are observations)."""
    T, n = len(X), len(X[0])
    mu = [sum(r[j] for r in X) / T for j in range(n)]
    return [[sum((r[i] - mu[i]) * (r[j] - mu[j]) for r in X) / (T - 1) for j in range(n)] for i in range(n)]
